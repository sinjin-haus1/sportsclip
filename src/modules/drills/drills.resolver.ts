import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { DrillsService } from './drills.service';
import { Drill } from './drill.model';
import { CreateDrillInput } from './dto/create-drill.input';

@Resolver(() => Drill)
export class DrillsResolver {
  constructor(private readonly drillsService: DrillsService) {}

  @Query(() => [Drill])
  async drills(@Args('coachId') coachId: string): Promise<Drill[]> {
    return this.drillsService.findByCoach(coachId);
  }

  @Query(() => [Drill])
  async drillsBySport(@Args('sport') sport: string): Promise<Drill[]> {
    return this.drillsService.findBySport(sport);
  }

  @Mutation(() => Drill)
  async createDrill(@Args('input') input: CreateDrillInput): Promise<Drill> {
    return this.drillsService.create(input);
  }
}
