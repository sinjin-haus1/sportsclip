import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
@Schema()
export class Video extends Document {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ required: true })
  coachId: string;

  @Field()
  @Prop({ required: true })
  title: string;

  @Field()
  @Prop()
  style: string; // COACHING_TIPS, GAME_BREAKDOWN, DRILL_DEMO, ATHLETE_SPOTLIGHT, PLAYBOOK

  @Field()
  @Prop()
  status: string; // pending, processing, completed, failed

  @Field()
  @Prop()
  sport: string;

  @Field()
  @Prop()
  aspectRatio: string; // 9:16, 1:1, 16:9

  @Field()
  @Prop()
  videoUrl: string;

  @Field()
  @Prop()
  thumbnailUrl: string;

  @Field(() => [String])
  @Prop({ type: [String], default: [] })
  hashtags: string[];

  @Field()
  @Prop()
  transcript: string;

  @Field()
  @Prop({ default: Date.now })
  createdAt: Date;

  @Field()
  @Prop({ default: Date.now })
  completedAt: Date;
}

export const VideoSchema = SchemaFactory.createForClass(Video);
