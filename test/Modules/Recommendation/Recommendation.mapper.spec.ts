import { describe, expect, it } from 'vitest';
import { 
  toRecommenderHistory, 
  toRecommenderProfile 
} from '../../../src/Modules/Recommendation/Recommendation.mapper.js';

const profile = {
  _id: '1',
  studentId: 's',
  readingLevel: '3F',
  genres: ['Thriller'],
  themes: ['liefde', 'thriller'],
  desiredLength: 'short' as const,
  readingGoal: 'lezen',
  answers: { leeservaring: 'spanning', waargebeurdOfFictie: 'waargebeurd' },
};

const book = {
  _id: 'b',
  title: 't',
  author: 'a',
  type: 'boek',
  description: 'd',
  level: '3F',
};

describe('recommender mapper', () => {
  it('vertaalt het leesprofiel zonder dubbele interesses', () => {
    expect(toRecommenderProfile(profile)).toEqual({
      interesses: 'liefde, thriller, spanning',
      leesniveau: '3F',
      voorkeur_genre: 'informatief',
    });
  });

  it('stuurt geen genrevoorkeur bij "maakt niet uit"', () => {
    const result = toRecommenderProfile({
      ...profile,
      answers: { waargebeurdOfFictie: 'maaktNietUit' },
    });
    expect(result.voorkeur_genre).toBeUndefined();
  });

  it('vertaalt de leeslijst en slaat boeken zonder code over', () => {
    expect(
      toRecommenderHistory([
        { literatureId: { ...book, cataloguscode: 'CAT-1' }, read: true, rating: 5 },
        { literatureId: { ...book, cataloguscode: 'CAT-2' }, read: false },
        { literatureId: book, read: true },
      ]),
    ).toEqual([
      { cataloguscode: 'CAT-1', interactietype: 'gelezen', beoordeling: 5 },
      { cataloguscode: 'CAT-2', interactietype: 'opgeslagen', beoordeling: undefined },
    ]);
  });
});
