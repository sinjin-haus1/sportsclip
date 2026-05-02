import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class UpdateAccountInput {
  @Field({ nullable: true })
  platform?: string;

  @Field({ nullable: true })
  accessToken?: string;

  @Field({ nullable: true })
  refreshToken?: string;

  @Field({ nullable: true })
  expiresAt?: Date;

  @Field({ nullable: true })
  isActive?: boolean;
}