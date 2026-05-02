import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { CoachesService } from './coaches.service';
import { Coach } from './coach.model';
import { CreateCoachInput } from './dto/create-coach.input';
import { UpdateCoachInput } from './dto/update-coach.input';

@Resolver(() => Coach)
export class CoachesResolver {
  constructor(private readonly coachesService: CoachesService) {}

  @Query(() => [Coach])
  async coaches(): Promise<Coach[]> {
    return this.coachesService.findAll();
  }

  @Query(() => Coach, { nullable: true })
  async coach(@Args('id') id: string): Promise<Coach> {
    return this.coachesService.findOne(id);
  }

  @Query(() => Coach, { nullable: true })
  async coachByEmail(@Args('email') email: string): Promise<Coach> {
    return this.coachesService.findByEmail(email);
  }

  @Mutation(() => Coach)
  async createCoach(@Args('input') input: CreateCoachInput): Promise<Coach> {
    return this.coachesService.create(input);
  }

  @Mutation(() => Coach)
  async updateCoach(
    @Args('id') id: string,
    @Args('input') input: UpdateCoachInput,
  ): Promise<Coach> {
    return this.coachesService.update(id, input);
  }

  @Mutation(() => Boolean)
  async deleteCoach(@Args('id') id: string): Promise<boolean> {
    return this.coachesService.remove(id);
  }
}
