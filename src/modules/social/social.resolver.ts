import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SocialService } from './social.service';
import { SocialPost } from './social-post.model';

@Resolver(() => SocialPost)
export class SocialResolver {
  constructor(
    @InjectModel(SocialPost.name) private socialModel: Model<SocialPost>,
    private readonly socialService: SocialService,
  ) {}

  @Query(() => [SocialPost])
  async socialPosts(): Promise<SocialPost[]> {
    return this.socialModel.find().sort({ createdAt: -1 }).exec();
  }

  @Query(() => [SocialPost])
  async socialPostsByCoach(@Args('coachId') coachId: string): Promise<SocialPost[]> {
    return this.socialService.findByCoach(coachId);
  }

  @Query(() => [SocialPost])
  async socialPostsByVideo(@Args('videoId') videoId: string): Promise<SocialPost[]> {
    return this.socialService.findByVideo(videoId);
  }

  @Mutation(() => SocialPost)
  async schedulePost(
    @Args('videoId') videoId: string,
    @Args('coachId') coachId: string,
    @Args('platform') platform: string,
    @Args('scheduledAt', { nullable: true }) scheduledAt?: Date,
  ): Promise<SocialPost> {
    return this.socialService.queuePost(videoId, coachId, platform, scheduledAt);
  }
}
