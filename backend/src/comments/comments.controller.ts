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
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CommentStatus } from './entities/comment.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('comments')
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @ApiOperation({ summary: 'Criar novo comentário' })
  @ApiResponse({ status: 201, description: 'Comentário criado com sucesso' })
  create(@Body() createCommentDto: CreateCommentDto) {
    return this.commentsService.create(createCommentDto);
  }

  @Post('authenticated')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar comentário autenticado' })
  @ApiResponse({ status: 201, description: 'Comentário criado com sucesso' })
  createAuthenticated(@Body() createCommentDto: CreateCommentDto, @Request() req) {
    return this.commentsService.create(createCommentDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Listar comentários' })
  @ApiResponse({ status: 200, description: 'Lista de comentários' })
  findAll(@Query() paginationDto: PaginationDto, @Query('articleId') articleId?: string, @Query('status') status?: CommentStatus) {
    return this.commentsService.findAll(paginationDto, articleId, status);
  }

  @Get('article/:articleId')
  @ApiOperation({ summary: 'Listar comentários de um artigo' })
  @ApiResponse({ status: 200, description: 'Comentários do artigo' })
  findByArticle(@Param('articleId') articleId: string) {
    return this.commentsService.findByArticle(articleId);
  }

  @Get('pending')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar comentários pendentes de moderação' })
  @ApiResponse({ status: 200, description: 'Comentários pendentes' })
  getPending() {
    return this.commentsService.getPendingComments();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obter comentário por ID' })
  @ApiResponse({ status: 200, description: 'Comentário encontrado' })
  @ApiResponse({ status: 404, description: 'Comentário não encontrado' })
  findOne(@Param('id') id: string) {
    return this.commentsService.findOne(id);
  }

  @Patch(':id/approve')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Aprovar comentário' })
  @ApiResponse({ status: 200, description: 'Comentário aprovado com sucesso' })
  approve(@Param('id') id: string) {
    return this.commentsService.approve(id);
  }

  @Patch(':id/reject')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Rejeitar comentário' })
  @ApiResponse({ status: 200, description: 'Comentário rejeitado com sucesso' })
  reject(@Param('id') id: string) {
    return this.commentsService.reject(id);
  }

  @Post(':id/like')
  @ApiOperation({ summary: 'Curtir comentário' })
  @ApiResponse({ status: 200, description: 'Comentário curtido com sucesso' })
  like(@Param('id') id: string) {
    return this.commentsService.incrementLike(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Deletar comentário' })
  @ApiResponse({ status: 200, description: 'Comentário deletado com sucesso' })
  remove(@Param('id') id: string) {
    return this.commentsService.remove(id);
  }
}
