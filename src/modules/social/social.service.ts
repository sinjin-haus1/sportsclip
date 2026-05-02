import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SocialPost } from './social-post.model';

@Injectable()
export class SocialService {
  constructor(@InjectModel(SocialPost.name) private postModel: Model<SocialPost>) {}

  async queuePost(videoId: string, coachId: string, platform: string, scheduledAt?: Date): Promise<SocialPost> {
    const post = new this.postModel({ videoId, coachId, platform, status: 'queued', scheduledAt });
    return post.save();
  }

  async findByCoach(coachId: string): Promise<SocialPost[]> {
    return this.postModel.find({ coachId }).sort({ createdAt: -1 }).exec();
  }

  async markPosted(id: string, postUrl: string): Promise<SocialPost> {
    return this.postModel.findByIdAndUpdate(id, { status: 'posted', postUrl }, { new: true }).exec();
  }

  async markFailed(id: string): Promise<SocialPost> {
    return this.postModel.findByIdAndUpdate(id, { status: 'failed' }, { new: true }).exec();
  }
}
