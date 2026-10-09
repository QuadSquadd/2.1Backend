import {
  Inject,
  InternalServerErrorException,
  NotFoundException,
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { READINGPROFILE_REPO } from './Repo/IReadingProfile.repository.js';
import type { IReadingProfileRepository } from './Repo/IReadingProfile.repository.js';
import type { ReadingProfileDocument } from './Models/ReadingProfile.schema.js';
import type { UpsertReadingProfileDto } from './Models/DTO/UpsertReadingProfileDto.js';

@Injectable()
export class ReadingProfileService {
  constructor(
    @Inject(READINGPROFILE_REPO)
    private readonly repo: IReadingProfileRepository,
  ) {}

  async getProfile(studentId: string): Promise<ReadingProfileDocument> {
    let profile: ReadingProfileDocument | null;

    try {
      profile = await this.repo.getProfile(studentId);
    } catch {
      throw new InternalServerErrorException(
        'Een onverwachte fout is opgetreden',
      );
    }

    if (!profile) {
      throw new NotFoundException('Reading profile not found');
    }

    return profile;
  }

  async upsertReadingProfile(
    studentId: string,
    profile: UpsertReadingProfileDto,
  ): Promise<ReadingProfileDocument> {
    const hasText = (value: unknown): value is string =>
      typeof value === 'string' && value.trim().length > 0; //check if text is string and has value

    const hasTextItems = (value: unknown): value is string[] =>
      Array.isArray(value) && value.length > 0 && value.every(hasText); //check if array has text items

    const hasAnswers =
      profile.answers !== null &&
      typeof profile.answers === 'object' &&
      !Array.isArray(profile.answers) &&
      Object.entries(profile.answers).length > 0 &&
      Object.entries(profile.answers).every(
        ([question, answer]) => hasText(question) && hasText(answer),
      ); //check if all answers have text questions and answers

    const hasRequiredAnswerKeys = requiredAnswerKeys.every(
      (key) =>
        Object.prototype.hasOwnProperty.call(profile.answers, key) &&
        Object.keys(profile.answers).length === requiredAnswerKeys.length,
    ); //check if all required answer keys are present
    if (
      !hasText(profile.readingLevel) ||
      !hasTextItems(profile.genres) ||
      !hasTextItems(profile.themes) ||
      !['short', 'medium', 'long'].includes(profile.desiredLength) ||
      !hasText(profile.readingGoal) ||
      !hasAnswers
    ) {
      throw new BadRequestException('Geen lege velden toegestaan');
    } else if (!hasRequiredAnswerKeys) {
      throw new BadRequestException(
        'Alle vereiste antwoorden moeten aanwezig zijn',
      );
    }

    try {
      return await this.repo.upsertReadingProfile(studentId, profile);
    } catch {
      throw new InternalServerErrorException(
        'Een onverwachte fout is opgetreden',
      );
    }
  }
}

const requiredAnswerKeys = [
  'leeservaring',
  'waargebeurdOfFictie',
  'tekstOfAfbeeldingen',
];
