import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bull';
import { VideosService } from './videos.service';
import { VideosResolver } from './videos.resolver';
import { Video, VideoSchema } from './video.model';
import { VideoProcessingService } from './video-processing.service';
import { TtsService } from './tts.service';
import { VideoProcessor } from './processors/video.processor';
import { SocialModule } from '../social/social.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Video.name, schema: VideoSchema }]),
    BullModule.registerQueue({ name: 'video-generation' }),
    BullModule.registerQueue({ name: 'social-posting' }),
    SocialModule,
  ],
  providers: [VideosService, VideosResolver, VideoProcessingService, TtsService, VideoProcessor],
  exports: [VideosService, VideoProcessingService, TtsService],
})
export class VideosModule {}