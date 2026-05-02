import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { VideosService } from './videos.service';
import { Video } from './video.model';
import { CreateVideoInput } from './dto/create-video.input';

@Resolver(() => Video)
export class VideosResolver {
  constructor(private readonly videosService: VideosService) {}

  @Query(() => [Video])
  async videos(): Promise<Video[]> {
    return this.videosService.findAll();
  }

  @Query(() => Video, { nullable: true })
  async video(@Args('id') id: string): Promise<Video> {
    return this.videosService.findOne(id);
  }

  @Query(() => [Video])
  async videosByCoach(@Args('coachId') coachId: string): Promise<Video[]> {
    return this.videosService.findByCoach(coachId);
  }

  @Mutation(() => Video)
  async createVideo(@Args('input') input: CreateVideoInput): Promise<Video> {
    return this.videosService.create(input);
  }

  @Mutation(() => Boolean)
  async deleteVideo(@Args('id') id: string): Promise<boolean> {
    return this.videosService.delete(id);
  }
}
