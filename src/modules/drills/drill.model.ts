import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
@Schema()
export class Drill extends Document {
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
  description: string;

  @Field()
  @Prop()
  sport: string; // basketball, football, soccer, baseball, tennis

  @Field()
  @Prop()
  difficulty: string; // beginner, intermediate, advanced

  @Field(() => [String])
  @Prop({ type: [String], default: [] })
  tags: string[];

  @Field()
  @Prop()
  videoUrl: string;

  @Field()
  @Prop({ default: Date.now })
  createdAt: Date;
}

export const DrillSchema = SchemaFactory.createForClass(Drill);
