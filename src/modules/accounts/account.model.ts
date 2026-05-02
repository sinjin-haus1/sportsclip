import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
@Schema()
export class Account extends Document {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ required: true })
  coachId: string;

  @Field()
  @Prop({ required: true })
  platform: string; // tiktok, instagram, youtube

  @Field()
  @Prop()
  accessToken: string;

  @Field()
  @Prop()
  refreshToken: string;

  @Field()
  @Prop()
  expiresAt: Date;

  @Field()
  @Prop({ default: true })
  isActive: boolean;

  @Field()
  @Prop({ default: Date.now })
  connectedAt: Date;
}

export const AccountSchema = SchemaFactory.createForClass(Account);
