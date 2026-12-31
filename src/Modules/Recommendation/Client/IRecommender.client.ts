export const RECOMMENDER_CLIENT = Symbol('RECOMMENDER_CLIENT');

// Deze vormen volgen het contract van de Python-API (app/schemas.py).
export interface RecommenderProfile {
  interesses: string;
  leesniveau?: string;
  voorkeur_genre?: 'fictie' | 'informatief';
}

export interface RecommenderInteraction {
  cataloguscode: string;
  interactietype: 'gelezen' | 'opgeslagen';
  beoordeling?: number;
}

export interface RecommenderBook {
  cataloguscode: string;
  uitleg: string;
}

export interface IRecommenderClient {
  /** Geeft null als de recommender het leesprofiel niet bruikbaar vindt. */
  recommend(
    profiel: RecommenderProfile,
    geschiedenis: RecommenderInteraction[],
    aantal: number,
  ): Promise<RecommenderBook[] | null>;
  /** Geeft een lege lijst als de recommender de code niet kent. */
  similar(cataloguscode: string, aantal: number): Promise<RecommenderBook[]>;
}
