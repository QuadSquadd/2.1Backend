import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ReadingProfile,
  ReadingProfileDocument,
} from '../Models/ReadingProfile.schema.js';
import type { IReadingProfileRepository } from './IReadingProfile.repository.js';
import type {
  ReadingProfileDataModel,
  ReadingProfileModel,
} from '../Models/ReadingProfile.model.js';

@Injectable()
export class MongoReadingProfileRepository implements IReadingProfileRepository {
  constructor(
    @InjectModel(ReadingProfile.name)
    private readonly readingProfileModel: Model<ReadingProfileDocument>,
  ) {}

  async getProfile(studentId: string): Promise<ReadingProfileModel | null> {
    const profile = await this.readingProfileModel.findOne({ studentId }).exec();
    return profile ? this.toModel(profile) : null;
  }

  async upsertReadingProfile(
    studentId: string,
    profile: ReadingProfileDataModel,
  ): Promise<ReadingProfileModel> {
    const updated = await this.readingProfileModel
      .findOneAndUpdate(
        { studentId },
        { $set: profile },
        { returnDocument: 'after', upsert: true, runValidators: true },
      )
      .exec();
    if (!updated) {
      throw new Error('Reading profile upsert did not return a document');
    }
    return this.toModel(updated);
  }

  private toModel(profile: ReadingProfileDocument): ReadingProfileModel {
    return {
      _id: profile._id.toString(),
      studentId: profile.studentId,
      readingLevel: profile.readingLevel,
      genres: profile.genres,
      themes: profile.themes,
      desiredLength: profile.desiredLength,
      readingGoal: profile.readingGoal,
      answers: Object.fromEntries(profile.answers),
    };
  }
}
