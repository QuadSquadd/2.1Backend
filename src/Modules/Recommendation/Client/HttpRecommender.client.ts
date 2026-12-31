import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  IRecommenderClient,
  RecommenderBook,
  RecommenderInteraction,
  RecommenderProfile,
} from './IRecommender.client.js';

const TIMEOUT_MS = 5000;

@Injectable()
export class HttpRecommenderClient implements IRecommenderClient {
  private readonly logger = new Logger(HttpRecommenderClient.name);

  constructor(private readonly config: ConfigService) {}

  async recommend(
    profiel: RecommenderProfile,
    geschiedenis: RecommenderInteraction[],
    aantal: number,
  ): Promise<RecommenderBook[] | null> {
    const response = await this.request('/recommendations', {
      method: 'POST',
      body: JSON.stringify({ aantal, profiel, geschiedenis }),
    });

    if (response.status === 422) {
      const body = (await response.json()) as { detail?: { code?: string } };
      if (body.detail?.code === 'LEESPROFIEL_ONTBREEKT') return null;
      this.fail(`Ongeldig verzoek: ${JSON.stringify(body)}`);
    }
    if (!response.ok) this.fail(`Status ${response.status}`);

    const body = (await response.json()) as {
      aanbevelingen: RecommenderBook[];
    };
    return body.aanbevelingen;
  }

  async similar(
    cataloguscode: string,
    aantal: number,
  ): Promise<RecommenderBook[]> {
    const response = await this.request(
      `/books/${encodeURIComponent(cataloguscode)}/similar?aantal=${aantal}`,
    );

    if (response.status === 404) return [];
    if (!response.ok) this.fail(`Status ${response.status}`);

    const body = (await response.json()) as {
      gelijkaardig: RecommenderBook[];
    };
    return body.gelijkaardig;
  }

  private async request(
    path: string,
    init: RequestInit = {},
  ): Promise<Response> {
    const baseUrl = this.config.getOrThrow<string>('RECOMMENDER_URL');
    const apiKey = this.config.get<string>('RECOMMENDER_API_KEY');

    try {
      return await fetch(`${baseUrl}${path}`, {
        ...init,
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { 'X-API-Key': apiKey } : {}),
        },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      this.fail(`Niet bereikbaar: ${String(error)}`);
    }
  }

  // De details gaan naar het log; de gebruiker krijgt een neutrale melding.
  private fail(reason: string): never {
    this.logger.error(`Recommender-API: ${reason}`);
    throw new ServiceUnavailableException(
      'Leesadvies is tijdelijk niet beschikbaar',
    );
  }
}
