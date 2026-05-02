import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
@Schema()
export class Coach extends Document {
  @Field(() => ID)
  _id: string;

  @Field()
  @Prop({ required: true })
  name: string;

  @Field()
  @Prop({ required: true, unique: true })
  email: string;

  @Field()
  @Prop()
  sport: string; // basketball, football, soccer, baseball, tennis, etc.

  @Field()
  @Prop()
  specialty: string; // youth, high school, college, pro, training

  @Field()
  @Prop()
  level: string; // youth, high school, college, professional

  @Field(() => [String])
  @Prop({ type: [String], default: [] })
  teams: string[];

  @Field()
  @Prop()
  avatarUrl: string;

  @Field()
  @Prop({ default: Date.now })
  createdAt: Date;

  @Field(() => [String])
  @Prop({ type: [String], default: [] })
  styles: string[]; // COACHING_TIPS, GAME_BREAKDOWN, DRILL_DEMO, ATHLETE_SPOTLIGHT, PLAYBOOK
}

export const CoachSchema = SchemaFactory.createForClass(Coach);
