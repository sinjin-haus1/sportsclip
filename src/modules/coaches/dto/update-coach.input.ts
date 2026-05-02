import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class UpdateCoachInput {
  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  email?: string;

  @Field({ nullable: true })
  sport?: string;

  @Field({ nullable: true })
  specialty?: string;

  @Field({ nullable: true })
  level?: string;

  @Field(() => [String], { nullable: true })
  teams?: string[];

  @Field({ nullable: true })
  avatarUrl?: string;

  @Field(() => [String], { nullable: true })
  styles?: string[];
}
