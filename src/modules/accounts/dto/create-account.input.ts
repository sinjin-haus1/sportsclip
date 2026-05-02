import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class CreateAccountInput {
  @Field()
  coachId: string;

  @Field()
  platform: string;

  @Field()
  accessToken: string;

  @Field({ nullable: true })
  refreshToken?: string;

  @Field({ nullable: true })
  expiresAt?: Date;
}
