import {
    Inject,
    Injectable,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common';
import { LITERATURE_REPO } from '../Literature/Repo/ILiterature.repository.js';
import type { ILiteratureRepository } from '../Literature/Repo/ILiterature.repository.js';
import { READINGLIST_REPO } from '../ReadingList/Repo/IReadingList.repository.js';
import type { IReadingListRepository } from '../ReadingList/Repo/IReadingList.repository.js';
import { READINGPROFILE_REPO } from '../ReadingProfile/Repo/IReadingProfile.repository.js';
import type { IReadingProfileRepository } from '../ReadingProfile/Repo/IReadingProfile.repository.js';
import type { LiteratureModel } from '../Literature/Models/Literature.model.js';
import { RECOMMENDER_CLIENT } from './Client/IRecommender.client.js';
import type {
    IRecommenderClient,
    RecommenderBook,
} from './Client/IRecommender.client.js';
import {
    toRecommenderHistory,
    toRecommenderProfile,
} from './Recommendation.mapper.js';
import type { AdviceResponseDto } from './Models/Response/AdviceResponseDto.js';

// Ruim meer dan 3 ophalen, zodat "Nieuw advies" kan doorbladeren.
const ADVICE_POOL = 12;
const SIMILAR_COUNT = 3;

@Injectable()
export class RecommendationService {
    constructor(
        @Inject(READINGPROFILE_REPO)
        private readonly profiles: IReadingProfileRepository,
        @Inject(READINGLIST_REPO)
        private readonly readingLists: IReadingListRepository,
        @Inject(LITERATURE_REPO)
        private readonly literature: ILiteratureRepository,
        @Inject(RECOMMENDER_CLIENT)
        private readonly recommender: IRecommenderClient,
    ) { }

    async getAdvice(studentId: string): Promise<AdviceResponseDto> {
        const [profile, readingList] = await this.fromDatabase(() =>
            Promise.all([
                this.profiles.getProfile(studentId),
                this.readingLists.getReadingList(studentId),
            ]),
        );

        // Zonder leesprofiel geen advies: de recommender wordt dan niet aangeroepen.
        if (!profile) throw new NotFoundException('Reading profile not found');

        const books = await this.recommender.recommend(
            toRecommenderProfile(profile),
            toRecommenderHistory(readingList?.items ?? []),
            ADVICE_POOL,
        );
        if (!books) throw new NotFoundException('Reading profile not found');

        const catalog = await this.fromDatabase(() =>
            this.literature.getLiterature(),
        );
        return this.toResponse(books, catalog);
    }

    async getSimilar(literatureId: string): Promise<AdviceResponseDto> {
        const catalog = await this.fromDatabase(() =>
            this.literature.getLiterature(),
        );
        const source = catalog.find((item) => item._id === literatureId);
        if (!source) throw new NotFoundException('Literature not found');
        if (!source.cataloguscode) return { items: [] };

        const books = await this.recommender.similar(
            source.cataloguscode,
            SIMILAR_COUNT,
        );
        return this.toResponse(books, catalog);
    }

    // Zet de codes van de recommender om naar onze eigen boeken, in dezelfde volgorde.
    private toResponse(
        books: RecommenderBook[],
        catalog: LiteratureModel[],
    ): AdviceResponseDto {
        const byCode = new Map(
            catalog.map((item) => [item.cataloguscode, item] as const),
        );
        const seenTitles = new Set<string>();

        const items = books.flatMap((book) => {
            const literature = byCode.get(book.cataloguscode);
            // Onbekende code overslaan; de catalogus bevat ook dubbele titels.
            if (!literature || seenTitles.has(literature.title)) return [];
            seenTitles.add(literature.title);
            return [{ literature, reason: book.uitleg }];
        });

        return { items };
    }

    private async fromDatabase<T>(query: () => Promise<T>): Promise<T> {
        try {
            return await query();
        } catch {
            throw new InternalServerErrorException(
                'Er is een onverwachte fout opgetreden',
            );
        }
    }
}
