export const DESIRED_LENGTHS = ['short', 'medium', 'long'] as const;
export type DesiredLength = (typeof DESIRED_LENGTHS)[number];

export interface ReadingProfileDataModel {
  readingLevel: string;
  genres: string[];
  themes: string[];
  desiredLength: DesiredLength;
  readingGoal: string;
  answers: Record<string, string>;
}

export interface ReadingProfileModel extends ReadingProfileDataModel {
  _id: string;
  studentId: string;
}
