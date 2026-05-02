import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SocialPost } from '../../social/social-post.model';
import { SocialService } from '../../social/social.service';
import { Account } from '../../accounts/account.model';

interface SocialJobData {
  videoId: string;
  coachId: string;
  videoPath: string;
  hashtags: string[];
  platforms: string[];
}

@Processor('social-posting')
export class SocialPostProcessor {
  private readonly logger = new Logger(SocialPostProcessor.name);

  constructor(
    @InjectModel(SocialPost.name) private postModel: Model<SocialPost>,
    @InjectModel(Account.name) private accountModel: Model<Account>,
    private socialService: SocialService,
  ) {}

  @Process('post-video')
  async handleSocialPost(job: Job<SocialJobData>) {
    const { videoId, coachId, videoPath, hashtags, platforms } = job.data;
    this.logger.log(`Processing social post job ${job.id} for video ${videoId}`);

    const results = [];

    for (const platform of platforms) {
      const post = new this.postModel({
        videoId,
        coachId,
        platform,
        status: 'queued',
      });
      await post.save();

      try {
        // Get the coach's account for this platform
        const account = await this.accountModel.findOne({ coachId, platform, isActive: true }).exec();

        if (!account || !account.accessToken) {
          this.logger.warn(`No active ${platform} account found for coach ${coachId}`);
          await post.updateOne({ status: 'failed' });
          results.push({ platform, success: false, error: 'No active account' });
          continue;
        }

        const caption = `Check out this drill! #${hashtags.slice(0, 5).join(' #')}`;
        const result = await this.socialService.postVideo(
          platform as any,
          videoPath,
          caption,
          hashtags,
          account.accessToken,
          { instagramAccountId: account._id?.toString() || '' },
        );

        if (result.success) {
          await post.updateOne({ status: 'posted', postUrl: result.postUrl });
          results.push({ platform, success: true, postUrl: result.postUrl });
        } else {
          await post.updateOne({ status: 'failed' });
          results.push({ platform, success: false, error: result.error });
        }
      } catch (error) {
        this.logger.error(`Social post failed for ${platform}: ${error}`);
        await post.updateOne({ status: 'failed' });
        results.push({ platform, success: false, error: String(error) });
      }
    }

    return results;
  }
}