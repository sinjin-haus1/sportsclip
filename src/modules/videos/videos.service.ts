import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { Video } from './video.model';
import { CreateVideoInput } from './dto/create-video.input';

@Injectable()
export class VideosService {
  constructor(
    @InjectModel(Video.name) private videoModel: Model<Video>,
    @InjectQueue('video-generation') private videoQueue: Queue,
  ) {}

  async create(input: CreateVideoInput): Promise<Video> {
    const video = new this.videoModel({ ...input, status: 'pending' });
    await video.save();
    await this.videoQueue.add('generate-video', { videoId: video._id.toString() });
    return video;
  }

  async findAll(): Promise<Video[]> {
    return this.videoModel.find().sort({ createdAt: -1 }).exec();
  }

  async findByCoach(coachId: string): Promise<Video[]> {
    return this.videoModel.find({ coachId }).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Video> {
    return this.videoModel.findById(id).exec();
  }

  async updateStatus(id: string, status: string, videoUrl?: string, thumbnailUrl?: string): Promise<Video> {
    const updates: any = { status };
    if (videoUrl) updates.videoUrl = videoUrl;
    if (thumbnailUrl) updates.thumbnailUrl = thumbnailUrl;
    if (status === 'completed') updates.completedAt = new Date();
    return this.videoModel.findByIdAndUpdate(id, updates, { new: true }).exec();
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.videoModel.findByIdAndDelete(id).exec();
    return !!result;
  }
}
