import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Article } from '../articles/entities/article.entity';
import { Category } from '../articles/entities/category.entity';
import { Tag } from '../articles/entities/tag.entity';
import { Comment } from '../comments/entities/comment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Article, Category, Tag, Comment])
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
