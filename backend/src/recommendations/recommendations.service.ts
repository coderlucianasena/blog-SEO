import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article, ArticleStatus } from '../articles/entities/article.entity';
import { User } from '../users/entities/user.entity';

interface RecommendationScore {
  article: Article;
  score: number;
  reasons: string[];
}

@Injectable()
export class RecommendationsService {
  constructor(
    @InjectRepository(Article)
    private articlesRepository: Repository<Article>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async getRelatedArticles(articleId: string, limit: number = 5): Promise<Article[]> {
    const article = await this.articlesRepository.findOne({
      where: { id: articleId },
      relations: ['category', 'tags', 'author'],
    });

    if (!article) {
      throw new NotFoundException('Artigo não encontrado');
    }

    const recommendations: RecommendationScore[] = [];

    // Get all published articles except the current one
    const allArticles = await this.articlesRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.tags', 'tags')
      .where('article.id != :id', { id: articleId })
      .andWhere('article.status = :status', { status: ArticleStatus.PUBLISHED })
      .getMany();

    for (const candidateArticle of allArticles) {
      const score = this.calculateSimilarityScore(article, candidateArticle);
      if (score.score > 0) {
        recommendations.push(score);
      }
    }

    // Sort by score and return top recommendations
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(rec => rec.article);
  }

  async getTrendingArticles(limit: number = 10): Promise<Article[]> {
    return this.articlesRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.tags', 'tags')
      .where('article.status = :status', { status: 'published' })
      .orderBy('article.viewCount', 'DESC')
      .addOrderBy('article.likeCount', 'DESC')
      .addOrderBy('article.createdAt', 'DESC')
      .limit(limit)
      .getMany();
  }

  async getPersonalizedRecommendations(userId: string, limit: number = 10): Promise<Article[]> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
      relations: ['articles'],
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Get user's reading history (articles they've viewed)
    const userArticles = user.articles || [];
    
    if (userArticles.length === 0) {
      // If no history, return trending articles
      return this.getTrendingArticles(limit);
    }

    const recommendations: RecommendationScore[] = [];
    const userCategories = new Set(userArticles.map(article => article.categoryId).filter(Boolean));
    const userTags = new Set(
      userArticles.flatMap(article => 
        article.tags?.map(tag => tag.name) || []
      )
    );

    // Get all published articles not authored by the user
    const allArticles = await this.articlesRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.tags', 'tags')
      .where('article.authorId != :userId', { userId })
      .andWhere('article.status = :status', { status: ArticleStatus.PUBLISHED })
      .getMany();

    for (const candidateArticle of allArticles) {
      const score = this.calculatePersonalizedScore(candidateArticle, userCategories, userTags);
      if (score.score > 0) {
        recommendations.push(score);
      }
    }

    // Sort by score and return top recommendations
    return recommendations
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(rec => rec.article);
  }

  private calculateSimilarityScore(article: Article, candidate: Article): RecommendationScore {
    let score = 0;
    const reasons: string[] = [];

    // Category similarity (40% weight)
    if (article.categoryId && candidate.categoryId && article.categoryId === candidate.categoryId) {
      score += 0.4;
      reasons.push('Mesma categoria');
    }

    // Tag similarity (30% weight)
    const articleTags = new Set(article.tags?.map(tag => tag.name) || []);
    const candidateTags = new Set(candidate.tags?.map(tag => tag.name) || []);
    const tagIntersection = new Set([...articleTags].filter(tag => candidateTags.has(tag)));
    const tagUnion = new Set([...articleTags, ...candidateTags]);
    
    if (tagUnion.size > 0) {
      const tagSimilarity = tagIntersection.size / tagUnion.size;
      score += tagSimilarity * 0.3;
      if (tagSimilarity > 0) {
        reasons.push(`${tagIntersection.size} tags em comum`);
      }
    }

    // Author similarity (15% weight)
    if (article.authorId === candidate.authorId) {
      score += 0.15;
      reasons.push('Mesmo autor');
    }

    // Popularity (10% weight)
    const popularityScore = Math.min(candidate.viewCount / 1000, 1); // Normalize to 0-1
    score += popularityScore * 0.1;
    if (popularityScore > 0.5) {
      reasons.push('Artigo popular');
    }

    // Recency (5% weight)
    const daysSincePublished = (Date.now() - candidate.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    const recencyScore = Math.max(0, 1 - (daysSincePublished / 30)); // Decay over 30 days
    score += recencyScore * 0.05;
    if (recencyScore > 0.7) {
      reasons.push('Artigo recente');
    }

    return {
      article: candidate,
      score,
      reasons,
    };
  }

  private calculatePersonalizedScore(
    candidate: Article,
    userCategories: Set<string>,
    userTags: Set<string>
  ): RecommendationScore {
    let score = 0;
    const reasons: string[] = [];

    // Category preference (40% weight)
    if (candidate.categoryId && userCategories.has(candidate.categoryId)) {
      score += 0.4;
      reasons.push('Categoria de interesse');
    }

    // Tag preference (30% weight)
    const candidateTags = candidate.tags?.map(tag => tag.name) || [];
    const matchingTags = candidateTags.filter(tag => userTags.has(tag));
    
    if (candidateTags.length > 0) {
      const tagMatchRatio = matchingTags.length / candidateTags.length;
      score += tagMatchRatio * 0.3;
      if (matchingTags.length > 0) {
        reasons.push(`${matchingTags.length} tags de interesse`);
      }
    }

    // Popularity (20% weight)
    const popularityScore = Math.min(candidate.viewCount / 1000, 1);
    score += popularityScore * 0.2;
    if (popularityScore > 0.5) {
      reasons.push('Artigo popular');
    }

    // Recency (10% weight)
    const daysSincePublished = (Date.now() - candidate.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    const recencyScore = Math.max(0, 1 - (daysSincePublished / 30));
    score += recencyScore * 0.1;
    if (recencyScore > 0.7) {
      reasons.push('Artigo recente');
    }

    return {
      article: candidate,
      score,
      reasons,
    };
  }
}
