import { Module } from '@nestjs/common';
import { RecommendationController } from './Recommendation.controller.js';
import { RecommendationService } from './Recommendation.service.js';
import { RECOMMENDER_CLIENT } from './Client/IRecommender.client.js';
import { HttpRecommenderClient } from './Client/HttpRecommender.client.js';

@Module({
  controllers: [RecommendationController],
  providers: [
    RecommendationService,
    { provide: RECOMMENDER_CLIENT, useClass: HttpRecommenderClient },
  ],
})
export class RecommendationModule {}
