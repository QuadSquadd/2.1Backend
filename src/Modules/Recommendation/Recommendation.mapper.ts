import type { ReadingListItemModel } from '../ReadingList/Models/ReadingList.model.js';
import type { ReadingProfileModel } from '../ReadingProfile/Models/ReadingProfile.model.js';
import type {
  RecommenderInteraction,
  RecommenderProfile,
} from './Client/IRecommender.client.js';

// Vertaalt het leesprofiel van de webapp naar wat de recommender begrijpt.
export function toRecommenderProfile(
  profile: ReadingProfileModel,
): RecommenderProfile {
  const feeling = profile.answers.leeservaring;
  const interests = [...profile.themes, ...profile.genres, feeling]
    .filter(Boolean)
    .map((value) => value.toLowerCase());

  const fictionChoice = profile.answers.waargebeurdOfFictie;

  return {
    interesses: [...new Set(interests)].join(', '),
    leesniveau: profile.readingLevel,
    voorkeur_genre:
      fictionChoice === 'fictie'
        ? 'fictie'
        : fictionChoice === 'waargebeurd'
          ? 'informatief'
          : undefined,
  };
}

// Vertaalt de leeslijst naar de leesgeschiedenis van de recommender.
export function toRecommenderHistory(
  items: ReadingListItemModel[],
): RecommenderInteraction[] {
  return items.flatMap((item) => {
    const cataloguscode = item.literatureId.cataloguscode;
    if (!cataloguscode) return [];

    return [
      {
        cataloguscode,
        interactietype: item.read ? 'gelezen' : 'opgeslagen',
        beoordeling: item.read ? item.rating : undefined,
      } satisfies RecommenderInteraction,
    ];
  });
}
