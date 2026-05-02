import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class CreateVideoInput {
  @Field()
  coachId: string;

  @Field()
  title: string;

  @Field()
  style: string;

  @Field({ nullable: true })
  sport?: string;

  @Field({ nullable: true })
  aspectRatio?: string;

  @Field(() => [String], { nullable: true })
  hashtags?: string[];

  @Field({ nullable: true })
  transcript?: string;
}
