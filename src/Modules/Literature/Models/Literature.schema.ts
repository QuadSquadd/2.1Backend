import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type LiteratureDocument = HydratedDocument<Literature>;

@Schema({ versionKey: false })
export class Literature {
  _id!: Types.ObjectId;

  // Koppelsleutel met de recommender-API (bv. CAT-00001).
  // sparse: boeken zonder code mogen, maar een code komt maar één keer voor.
  @Prop({ type: String, unique: true, sparse: true })
  cataloguscode?: string;

  @Prop({ required: true, type: String })
  title: string;

  @Prop({ required: true, type: String })
  author: string;

  @Prop({ required: true, type: String })
  type: string;

  @Prop({ required: true, type: String })
  description: string;

  @Prop({ required: true, type: String })
  level: string;

  @Prop({ type: [String] })
  themes: string[];

  @Prop({ type: [String] })
  genre: string[];

  @Prop({ type: Number })
  length: number;

  @Prop({ type: String })
  url: string;
}

export const LiteratureSchema = SchemaFactory.createForClass(Literature);
