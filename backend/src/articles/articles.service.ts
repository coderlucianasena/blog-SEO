import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article, ArticleStatus } from './entities/article.entity';
import { Category } from './entities/category.entity';
import { Tag } from './entities/tag.entity';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article)
    private articlesRepository: Repository<Article>,
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
    @InjectRepository(Tag)
    private tagsRepository: Repository<Tag>,
  ) {}

  async create(createArticleDto: CreateArticleDto, authorId: string): Promise<Article> {
    const { tags, ...articleData } = createArticleDto;
    
    const article = this.articlesRepository.create({
      ...articleData,
      authorId,
      publishedAt: createArticleDto.status === 'published' ? new Date() : null,
    });

    const savedArticle = await this.articlesRepository.save(article);

    // Handle tags
    if (tags && tags.length > 0) {
      const tagEntities = tags.map(tagName => 
        this.tagsRepository.create({
          name: tagName,
          articleId: savedArticle.id,
        })
      );
      await this.tagsRepository.save(tagEntities);
    }

    return this.findOne(savedArticle.id);
  }

  async findAll(paginationDto: PaginationDto, status?: string) {
    const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'DESC' } = paginationDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.articlesRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.tags', 'tags');

    if (status) {
      queryBuilder.where('article.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        '(article.title ILIKE :search OR article.content ILIKE :search OR article.excerpt ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    queryBuilder
      .orderBy(`article.${sortBy}`, sortOrder)
      .skip(skip)
      .take(limit);

    const [articles, total] = await queryBuilder.getManyAndCount();

    return {
      data: articles,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Article> {
    const article = await this.articlesRepository.findOne({
      where: { id },
      relations: ['author', 'category', 'tags', 'comments'],
    });

    if (!article) {
      throw new NotFoundException('Artigo não encontrado');
    }

    return article;
  }

  async findBySlug(slug: string): Promise<Article> {
    const article = await this.articlesRepository.findOne({
      where: { slug, status: ArticleStatus.PUBLISHED },
      relations: ['author', 'category', 'tags', 'comments'],
    });

    if (!article) {
      throw new NotFoundException('Artigo não encontrado');
    }

    // Increment view count
    await this.articlesRepository.increment({ id: article.id }, 'viewCount', 1);
    article.viewCount += 1;

    return article;
  }

  async update(id: string, updateArticleDto: UpdateArticleDto, userId: string): Promise<Article> {
    const article = await this.findOne(id);

    // Check if user is the author or admin
    if (article.authorId !== userId) {
      throw new NotFoundException('Artigo não encontrado');
    }

    Object.assign(article, updateArticleDto);

    if (updateArticleDto.status === ArticleStatus.PUBLISHED && !article.publishedAt) {
      article.publishedAt = new Date();
    }

    const savedArticle = await this.articlesRepository.save(article);

    // Handle tags update
    if (updateArticleDto.tags) {
      // Remove existing tags
      await this.tagsRepository.delete({ articleId: id });

      // Add new tags
      if (updateArticleDto.tags.length > 0) {
        const tagEntities = updateArticleDto.tags.map(tagName => 
          this.tagsRepository.create({
            name: tagName,
            articleId: id,
          })
        );
        await this.tagsRepository.save(tagEntities);
      }
    }

    return this.findOne(id);
  }

  async remove(id: string, userId: string): Promise<void> {
    const article = await this.findOne(id);

    // Check if user is the author or admin
    if (article.authorId !== userId) {
      throw new NotFoundException('Artigo não encontrado');
    }

    await this.articlesRepository.remove(article);
  }

  async incrementLike(id: string): Promise<Article> {
    await this.articlesRepository.increment({ id }, 'likeCount', 1);
    return this.findOne(id);
  }

  async getRelatedArticles(id: string, limit: number = 5): Promise<Article[]> {
    const article = await this.findOne(id);
    
    const relatedArticles = await this.articlesRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.tags', 'tags')
      .where('article.id != :id', { id })
      .andWhere('article.status = :status', { status: ArticleStatus.PUBLISHED })
      .andWhere(
        '(article.categoryId = :categoryId OR article.authorId = :authorId)',
        { categoryId: article.categoryId, authorId: article.authorId }
      )
      .orderBy('article.viewCount', 'DESC')
      .addOrderBy('article.createdAt', 'DESC')
      .limit(limit)
      .getMany();

    return relatedArticles;
  }

  async getTrendingArticles(limit: number = 10): Promise<Article[]> {
    return this.articlesRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.tags', 'tags')
      .where('article.status = :status', { status: ArticleStatus.PUBLISHED })
      .orderBy('article.viewCount', 'DESC')
      .addOrderBy('article.likeCount', 'DESC')
      .addOrderBy('article.createdAt', 'DESC')
      .limit(limit)
      .getMany();
  }
}
