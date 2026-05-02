import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bull';
import { SocialService } from './social.service';
import { SocialResolver } from './social.resolver';
import { SocialPost, SocialPostSchema } from './social-post.model';
import { SocialPostProcessor } from './processors/social-post.processor';
import { AccountsModule } from '../accounts/accounts.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: SocialPost.name, schema: SocialPostSchema }]),
    BullModule.registerQueue({ name: 'social-posting' }),
    AccountsModule,
  ],
  providers: [SocialService, SocialResolver, SocialPostProcessor],
  exports: [SocialService],
})
export class SocialModule {}