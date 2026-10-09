import { describe, expect, it, test, vi } from 'vitest';
import { UpsertReadingProfileDto } from '../../../src/Modules/ReadingProfile/Models/DTO/UpsertReadingProfileDto.js';
import type { ReadingProfileDocument } from '../../../src/Modules/ReadingProfile/Models/ReadingProfile.schema.js';
import type { IReadingProfileRepository } from '../../../src/Modules/ReadingProfile/Repo/IReadingProfile.repository.js';
import { ReadingProfileService } from '../../../src/Modules/ReadingProfile/ReadingProfile.service.js';

describe('ReadingProfileService', () => {
  it('TC-04 slaat een bijgewerkt profiel op en haalt het volledige bijgewerkte profiel op', async () => {
    type MockProfile = {
      _id: string;
      studentId: string;
      readingLevel: string;
      genres: string[];
      themes: string[];
      desiredLength: 'short' | 'medium' | 'long';
      readingGoal: string;
      answers: Record<string, string>;
    };

    const studentId = '00000000-0000-4000-8000-000000000001';
    const initialProfile: MockProfile = {
      _id: '000000000000000000000001',
      studentId,
      readingLevel: '2F',
      genres: ['Fantasy'],
      themes: ['vriendschap'],
      desiredLength: 'short',
      readingGoal: 'Een boek per maand lezen',
      answers: {
        leeservaring: 'ontspanning',
        waargebeurdOfFictie: 'fictie',
        tekstOfAfbeeldingen: 'alleenTekst',
      },
    };
    const updatedData = {
      readingLevel: '3F',
      genres: ['Thriller', 'Mystery'],
      themes: ['avontuur'],
      desiredLength: 'long' as const,
      readingGoal: 'Twee boeken per maand lezen',
      answers: {
        leeservaring: 'spanning',
        waargebeurdOfFictie: 'waargebeurd',
        tekstOfAfbeeldingen: 'metAfbeeldingen',
      },
    };
    const expectedProfile = { ...initialProfile, ...updatedData };
    const mockDatabase = new Map<string, MockProfile>([
      [studentId, initialProfile],
    ]);
    const repository: IReadingProfileRepository = {
      getProfile: vi.fn<IReadingProfileRepository['getProfile']>(async (id) => {
        const profile = mockDatabase.get(id);
        return profile ? (profile as unknown as ReadingProfileDocument) : null;
      }),
      upsertReadingProfile: vi.fn<
        IReadingProfileRepository['upsertReadingProfile']
      >(async (id, profile) => {
        const existingProfile = mockDatabase.get(id);
        if (!existingProfile) {
          throw new Error('Profile not found in mock database');
        }

        const updatedProfile: MockProfile = { ...existingProfile, ...profile };
        mockDatabase.set(id, updatedProfile);
        return updatedProfile as unknown as ReadingProfileDocument;
      }),
    };
    const service = new ReadingProfileService(repository);
    const profile = Object.assign(new UpsertReadingProfileDto(), updatedData);

    await service.upsertReadingProfile(studentId, profile);

    expect(repository.upsertReadingProfile).toHaveBeenCalledWith(
      studentId,
      profile,
    );
    expect(mockDatabase.get(studentId)).toEqual(expectedProfile);
    await expect(service.getProfile(studentId)).resolves.toEqual(
      expectedProfile,
    );
    expect(repository.getProfile).toHaveBeenCalledWith(studentId);
  });

  it('TC-02 weigert een ongeldige gewenste lengte zonder het profiel op te slaan', async () => {
    const repository: IReadingProfileRepository = {
      getProfile: vi.fn<IReadingProfileRepository['getProfile']>(),
      upsertReadingProfile:
        vi.fn<IReadingProfileRepository['upsertReadingProfile']>(),
    };
    const service = new ReadingProfileService(repository);
    const profile = Object.assign(new UpsertReadingProfileDto(), {
      readingLevel: '2F',
      genres: ['Fantasy'],
      themes: ['vriendschap'],
      desiredLength: 'extra-long',
      readingGoal: 'Een boek per maand lezen',
      answers: {
        leeservaring: 'spanning',
        waargebeurdOfFictie: 'fictie',
        tekstOfAfbeeldingen: 'alleenTekst',
      },
    });

    await expect(
      service.upsertReadingProfile(
        '00000000-0000-4000-8000-000000000001',
        profile,
      ),
    ).rejects.toMatchObject({
      status: 400,
      response: { message: 'Geen lege velden toegestaan' },
    });
    expect(repository.upsertReadingProfile).not.toHaveBeenCalled();
  });

  it('TC-02 weigert een ongeldige keys voor de vragen zonder profiel op te slaan', async () => {
    const repository: IReadingProfileRepository = {
      getProfile: vi.fn<IReadingProfileRepository['getProfile']>(),
      upsertReadingProfile:
        vi.fn<IReadingProfileRepository['upsertReadingProfile']>(),
    };
    const service = new ReadingProfileService(repository);
    const profile = Object.assign(new UpsertReadingProfileDto(), {
      readingLevel: '2F',
      genres: ['Fantasy'],
      themes: ['vriendschap'],
      desiredLength: 'medium',
      readingGoal: 'Een boek per maand lezen',
      answers: {
        verkeerdeKey: 'spanning',
        waargebeurdOfFictie: 'fictie',
        tekstOfAfbeeldingen: 'alleenTekst',
      },
    });
    await expect(
      service.upsertReadingProfile(
        '00000000-0000-4000-8000-000000000001',
        profile,
      ),
    ).rejects.toMatchObject({
      status: 400,
      response: { message: 'Alle vereiste antwoorden moeten aanwezig zijn' },
    });
    expect(repository.upsertReadingProfile).not.toHaveBeenCalled();
  });

  test.each([
    ['readingLevel', ''],
    ['genres', []],
    ['themes', ['']],
    ['readingGoal', '   '],
    ['answers', {}],
    ['answers', { leeservaring: '  ' }],
  ])('TC-02 weigert een leeg verplicht veld (%s)', async (field, value) => {
    const repository: IReadingProfileRepository = {
      getProfile: vi.fn<IReadingProfileRepository['getProfile']>(),
      upsertReadingProfile:
        vi.fn<IReadingProfileRepository['upsertReadingProfile']>(),
    };
    const service = new ReadingProfileService(repository);
    const profile = Object.assign(new UpsertReadingProfileDto(), {
      readingLevel: '2F',
      genres: ['Fantasy'],
      themes: ['vriendschap'],
      desiredLength: 'medium',
      readingGoal: 'Een boek per maand lezen',
      answers: {
        leeservaring: 'spanning',
        waargebeurdOfFictie: 'fictie',
        tekstOfAfbeeldingen: 'alleenTekst',
      },
      [field]: value,
    });

    await expect(
      service.upsertReadingProfile(
        '00000000-0000-4000-8000-000000000001',
        profile,
      ),
    ).rejects.toMatchObject({
      status: 400,
      response: { message: 'Geen lege velden toegestaan' },
    });
    expect(repository.upsertReadingProfile).not.toHaveBeenCalled();
  });
});
