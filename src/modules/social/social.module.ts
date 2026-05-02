import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SocialService } from './social.service';
import { SocialResolver } from './social.resolver';
import { SocialPost, SocialPostSchema } from './social-post.model';
import { AccountsModule } from '../accounts/accounts.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: SocialPost.name, schema: SocialPostSchema }]),
  ],
  providers: [SocialService, SocialResolver],
  exports: [SocialService],
})
export class SocialModule {}
