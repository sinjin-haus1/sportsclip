import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class CreateDrillInput {
  @Field()
  coachId: string;

  @Field()
  title: string;

  @Field({ nullable: true })
  description?: string;

  @Field()
  sport: string;

  @Field({ nullable: true })
  difficulty?: string;

  @Field(() => [String], { nullable: true })
  tags?: string[];

  @Field({ nullable: true })
  videoUrl?: string;
}
