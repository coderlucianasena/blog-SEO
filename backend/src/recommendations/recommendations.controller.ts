import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { RecommendationsService } from './recommendations.service';

@ApiTags('recommendations')
@Controller('recommendations')
export class RecommendationsController {
  constructor(private readonly recommendationsService: RecommendationsService) {}

  @Get('articles/:id/related')
  @ApiOperation({ summary: 'Obter artigos relacionados' })
  @ApiResponse({ status: 200, description: 'Artigos relacionados' })
  getRelatedArticles(@Param('id') id: string, @Query('limit') limit?: number) {
    return this.recommendationsService.getRelatedArticles(id, limit);
  }

  @Get('trending')
  @ApiOperation({ summary: 'Obter artigos em alta' })
  @ApiResponse({ status: 200, description: 'Artigos em alta' })
  getTrendingArticles(@Query('limit') limit?: number) {
    return this.recommendationsService.getTrendingArticles(limit);
  }

  @Get('personalized/:userId')
  @ApiOperation({ summary: 'Obter recomendações personalizadas' })
  @ApiResponse({ status: 200, description: 'Recomendações personalizadas' })
  getPersonalizedRecommendations(@Param('userId') userId: string, @Query('limit') limit?: number) {
    return this.recommendationsService.getPersonalizedRecommendations(userId, limit);
  }
}
