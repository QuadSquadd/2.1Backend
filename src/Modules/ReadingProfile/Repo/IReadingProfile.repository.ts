import type {
  ReadingProfileDataModel,
  ReadingProfileModel,
} from '../Models/ReadingProfile.model.js';

export const READINGPROFILE_REPO = Symbol('PROFIEL_REPOSITORY');

export interface IReadingProfileRepository {
  getProfile(studentId: string): Promise<ReadingProfileModel | null>;
  upsertReadingProfile(
    studentId: string,
    profile: ReadingProfileDataModel,
  ): Promise<ReadingProfileModel>;
}
