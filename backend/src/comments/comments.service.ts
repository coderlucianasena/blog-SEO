import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment, CommentStatus } from './entities/comment.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
  ) {}

  async create(createCommentDto: CreateCommentDto, userId?: string): Promise<Comment> {
    const comment = this.commentsRepository.create({
      ...createCommentDto,
      authorId: userId,
      isAnonymous: !userId,
    });

    return this.commentsRepository.save(comment);
  }

  async findAll(paginationDto: PaginationDto, articleId?: string, status?: CommentStatus) {
    const { page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'DESC' } = paginationDto;
    const skip = (page - 1) * limit;

    const queryBuilder = this.commentsRepository
      .createQueryBuilder('comment')
      .leftJoinAndSelect('comment.author', 'author')
      .leftJoinAndSelect('comment.article', 'article')
      .leftJoinAndSelect('comment.parent', 'parent')
      .leftJoinAndSelect('comment.replies', 'replies');

    if (articleId) {
      queryBuilder.where('comment.articleId = :articleId', { articleId });
    }

    if (status) {
      queryBuilder.andWhere('comment.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        'comment.content ILIKE :search OR comment.authorName ILIKE :search',
        { search: `%${search}%` }
      );
    }

    queryBuilder
      .orderBy(`comment.${sortBy}`, sortOrder)
      .skip(skip)
      .take(limit);

    const [comments, total] = await queryBuilder.getManyAndCount();

    return {
      data: comments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<Comment> {
    const comment = await this.commentsRepository.findOne({
      where: { id },
      relations: ['author', 'article', 'parent', 'replies'],
    });

    if (!comment) {
      throw new NotFoundException('Comentário não encontrado');
    }

    return comment;
  }

  async findByArticle(articleId: string): Promise<Comment[]> {
    return this.commentsRepository
      .createQueryBuilder('comment')
      .leftJoinAndSelect('comment.author', 'author')
      .leftJoinAndSelect('comment.replies', 'replies')
      .where('comment.articleId = :articleId', { articleId })
      .andWhere('comment.status = :status', { status: CommentStatus.APPROVED })
      .andWhere('comment.parentId IS NULL')
      .orderBy('comment.createdAt', 'ASC')
      .getMany();
  }

  async updateStatus(id: string, status: CommentStatus): Promise<Comment> {
    const comment = await this.findOne(id);
    comment.status = status;
    return this.commentsRepository.save(comment);
  }

  async approve(id: string): Promise<Comment> {
    return this.updateStatus(id, CommentStatus.APPROVED);
  }

  async reject(id: string): Promise<Comment> {
    return this.updateStatus(id, CommentStatus.REJECTED);
  }

  async remove(id: string): Promise<void> {
    const comment = await this.findOne(id);
    await this.commentsRepository.remove(comment);
  }

  async incrementLike(id: string): Promise<Comment> {
    await this.commentsRepository.increment({ id }, 'likeCount', 1);
    return this.findOne(id);
  }

  async getPendingComments(): Promise<Comment[]> {
    return this.commentsRepository
      .createQueryBuilder('comment')
      .leftJoinAndSelect('comment.author', 'author')
      .leftJoinAndSelect('comment.article', 'article')
      .where('comment.status = :status', { status: CommentStatus.PENDING })
      .orderBy('comment.createdAt', 'DESC')
      .getMany();
  }
}
