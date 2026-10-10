import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import {
  DESIRED_LENGTHS,
  type DesiredLength,
} from './ReadingProfile.model.js';

@Schema({ versionKey: false })
export class ReadingProfile {
  _id!: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  studentId: string;

  @Prop({ type: String, required: true })
  readingLevel: string;

  @Prop({ type: [String], default: [], required: true })
  genres: string[];

  @Prop({ type: [String], default: [], required: true })
  themes: string[];

  @Prop({ type: String, enum: DESIRED_LENGTHS, required: true })
  desiredLength: DesiredLength;

  @Prop({ type: String, required: true })
  readingGoal: string;

  @Prop({ type: Map, of: String, default: {}, required: true })
  answers: Map<string, string>;
}

export type ReadingProfileDocument = HydratedDocument<ReadingProfile>;

export const ReadingProfileSchema =
  SchemaFactory.createForClass(ReadingProfile);
