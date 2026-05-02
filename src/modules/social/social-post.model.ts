import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
@Schema()
export class SocialPost extends Document {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ required: true })
  videoId: string;

  @Field()
  @Prop({ required: true })
  coachId: string;

  @Field()
  @Prop({ required: true })
  platform: string;

  @Field()
  @Prop()
  status: string; // queued, posted, failed

  @Field()
  @Prop()
  postUrl: string;

  @Field()
  @Prop()
  scheduledAt: Date;

  @Field()
  @Prop({ default: Date.now })
  createdAt: Date;
}

export const SocialPostSchema = SchemaFactory.createForClass(SocialPost);
