import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { Video } from '../video.model';
import { VideoProcessingService, SceneConfig } from '../video-processing.service';
import { TtsService } from '../tts.service';
import { SocialService } from '../../social/social.service';
import { TRENDING_HASHTAGS } from '../../../common/constants';

interface VideoJobData {
  videoId: string;
}

@Processor('video-generation')
export class VideoProcessor {
  private readonly logger = new Logger(VideoProcessor.name);

  constructor(
    @InjectModel(Video.name) private videoModel: Model<Video>,
    private videoProcessingService: VideoProcessingService,
    private ttsService: TtsService,
    private socialService: SocialService,
    @InjectQueue('social-posting') private socialQueue: Queue,
  ) {}

  @Process('generate-video')
  async handleVideoGeneration(job: Job<VideoJobData>) {
    const { videoId } = job.data;
    this.logger.log(`Processing video job ${job.id} for video ${videoId}`);

    let video: any;
    try {
      video = await this.videoModel.findById(videoId).exec();
      if (!video) throw new Error(`Video ${videoId} not found`);
    } catch (err) {
      this.logger.error(`Failed to load video ${videoId}: ${err}`);
      throw err;
    }

    // 1. Mark as processing
    await this.videoModel.findByIdAndUpdate(videoId, { status: 'processing' }).exec();

    try {
      const sport = video.sport || 'basketball';
      const style = video.style || 'COACHING_TIPS';
      const hashtags = TRENDING_HASHTAGS[sport as keyof typeof TRENDING_HASHTAGS] || [];

      // 2. Generate TTS audio from transcript
      const transcript = video.transcript || 'Welcome to today\'s coaching tip. Let\'s break down this drill and get you game-ready!';
      const audioPath = await this.ttsService.synthesize({ text: transcript, provider: 'openai' });

      // 3. Build FFmpeg scene config
      const sceneConfig: SceneConfig = {
        drillText: video.title || 'Drill of the Day',
        hookText: this.videoProcessingService.buildHookText(sport, style),
        style,
        sport,
        aspectRatio: (video.aspectRatio as any) || '9:16',
        transcriptText: transcript,
      };

      // 4. Generate all aspect ratio versions
      const results = await this.videoProcessingService.buildAllAspectRatios(sceneConfig);
      const primaryResult = results['9:16'] || Object.values(results)[0];
      const { videoPath } = primaryResult;

      // 5. Upload to cloud storage (stub — would upload to Cloudinary/S3)
      const videoUrl = await this.uploadToCloud(videoPath);
      const thumbnailUrl = await this.uploadToCloud(primaryResult.thumbnailPath || videoPath);

      // 6. Mark video completed
      await this.videoModel.findByIdAndUpdate(videoId, {
        status: 'completed',
        videoUrl,
        thumbnailUrl,
        hashtags,
        completedAt: new Date(),
      }).exec();

      // 7. Queue social posts for all connected accounts
      await this.queueSocialPosts(videoId, video.coachId, videoPath, hashtags);

      this.logger.log(`Video ${videoId} completed successfully`);
      return { success: true, videoUrl };
    } catch (error) {
      this.logger.error(`Video ${videoId} failed: ${error}`);
      await this.videoModel.findByIdAndUpdate(videoId, { status: 'failed' }).exec();
      throw error;
    }
  }

  private async uploadToCloud(filePath: string): Promise<string> {
    // Stub: Upload to Cloudinary
    // In production: await cloudinary.uploader.upload(filePath, { resource_type: 'video' })
    const fakeUrl = `https://res.cloudinary.com/sportsclip/video/upload/v1/${filePath.split('/').pop()}`;
    this.logger.log(`Cloud upload stub: ${filePath} -> ${fakeUrl}`);
    return fakeUrl;
  }

  private async queueSocialPosts(videoId: string, coachId: string, videoPath: string, hashtags: string[]) {
    // Queue posts to social platforms
    await this.socialQueue.add('post-video', {
      videoId,
      coachId,
      videoPath,
      hashtags,
      platforms: ['tiktok', 'instagram', 'youtube'],
    });
  }
}