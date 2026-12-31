import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiForbiddenResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiServiceUnavailableResponse,
    ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { RecommendationService } from './Recommendation.service.js';
import { AdviceResponseDto } from './Models/Response/AdviceResponseDto.js';
import { ApiErrorResponseDto } from '../ApiErrorResponseDto.js';
import { RolesGuard } from '../Auth/Guards/Roles.Guard.js';
import { Roles } from '../Auth/Guards/Decorators/Roles.Decorator.js';
import type { AuthenticatedRequest } from '../Auth/Guards/AuthenticatedRequest.js';

@ApiBearerAuth('access-token')
@ApiUnauthorizedResponse({ type: ApiErrorResponseDto })
@ApiForbiddenResponse({ type: ApiErrorResponseDto })
@ApiServiceUnavailableResponse({ type: ApiErrorResponseDto })
@UseGuards(RolesGuard)
@Roles('STUDENT')
@Controller('/advies')
export class RecommendationController {
    constructor(private readonly service: RecommendationService) { }

    // Het studentId komt uit het token, dus een student kan alleen eigen advies opvragen.
    @ApiOperation({ operationId: 'getAdvice' })
    @ApiOkResponse({ type: AdviceResponseDto })
    @ApiNotFoundResponse({ type: ApiErrorResponseDto })
    @Get()
    getAdvice(
        @Req() request: AuthenticatedRequest,
    ): Promise<AdviceResponseDto> {
        return this.service.getAdvice(request.user.studentId!);
    }

    @ApiOperation({ operationId: 'getSimilarLiterature' })
    @ApiOkResponse({ type: AdviceResponseDto })
    @ApiNotFoundResponse({ type: ApiErrorResponseDto })
    @Get('vergelijkbaar/:literatureId')
    getSimilar(
        @Param('literatureId') literatureId: string,
    ): Promise<AdviceResponseDto> {
        return this.service.getSimilar(literatureId);
    }
}
