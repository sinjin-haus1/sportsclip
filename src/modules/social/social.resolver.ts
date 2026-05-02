import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { SocialService } from './social.service';
import { SocialPost } from './social-post.model';

@Resolver(() => SocialPost)
export class SocialResolver {
  constructor(private readonly socialService: SocialService) {}

  @Query(() => [SocialPost])
  async socialPosts(@Args('coachId') coachId: string): Promise<SocialPost[]> {
    return this.socialService.findByCoach(coachId);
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
