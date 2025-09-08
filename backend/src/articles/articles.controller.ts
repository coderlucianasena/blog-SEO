import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ArticlesService } from './articles.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('articles')
@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar novo artigo' })
  @ApiResponse({ status: 201, description: 'Artigo criado com sucesso' })
  create(@Body() createArticleDto: CreateArticleDto, @Request() req) {
    return this.articlesService.create(createArticleDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Listar artigos' })
  @ApiResponse({ status: 200, description: 'Lista de artigos' })
  findAll(@Query() paginationDto: PaginationDto, @Query('status') status?: string) {
    return this.articlesService.findAll(paginationDto, status);
  }

  @Get('trending')
  @ApiOperation({ summary: 'Listar artigos em alta' })
  @ApiResponse({ status: 200, description: 'Lista de artigos em alta' })
  getTrending(@Query('limit') limit?: number) {
    return this.articlesService.getTrendingArticles(limit);
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Obter artigo por slug' })
  @ApiResponse({ status: 200, description: 'Artigo encontrado' })
  @ApiResponse({ status: 404, description: 'Artigo não encontrado' })
  findBySlug(@Param('slug') slug: string) {
    return this.articlesService.findBySlug(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter artigo por ID' })
  @ApiResponse({ status: 200, description: 'Artigo encontrado' })
  @ApiResponse({ status: 404, description: 'Artigo não encontrado' })
  findOne(@Param('id') id: string) {
    return this.articlesService.findOne(id);
  }

  @Get(':id/related')
  @ApiOperation({ summary: 'Obter artigos relacionados' })
  @ApiResponse({ status: 200, description: 'Artigos relacionados' })
  getRelated(@Param('id') id: string, @Query('limit') limit?: number) {
    return this.articlesService.getRelatedArticles(id, limit);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar artigo' })
  @ApiResponse({ status: 200, description: 'Artigo atualizado com sucesso' })
  @ApiResponse({ status: 404, description: 'Artigo não encontrado' })
  update(@Param('id') id: string, @Body() updateArticleDto: UpdateArticleDto, @Request() req) {
    return this.articlesService.update(id, updateArticleDto, req.user.id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deletar artigo' })
  @ApiResponse({ status: 200, description: 'Artigo deletado com sucesso' })
  @ApiResponse({ status: 404, description: 'Artigo não encontrado' })
  remove(@Param('id') id: string, @Request() req) {
    return this.articlesService.remove(id, req.user.id);
  }

  @Post(':id/like')
  @ApiOperation({ summary: 'Curtir artigo' })
  @ApiResponse({ status: 200, description: 'Artigo curtido com sucesso' })
  like(@Param('id') id: string) {
    return this.articlesService.incrementLike(id);
  }
}
