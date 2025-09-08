import { DataSource } from 'typeorm';
import { Comment, CommentStatus } from '../../comments/entities/comment.entity';
import { Article } from '../../articles/entities/article.entity';
import { User } from '../../users/entities/user.entity';

export async function seedComments(dataSource: DataSource): Promise<void> {
  const commentRepository = dataSource.getRepository(Comment);
  const articleRepository = dataSource.getRepository(Article);
  const userRepository = dataSource.getRepository(User);

  // Get articles
  const articles = await articleRepository.find({ take: 3 });
  const user = await userRepository.findOne({ where: { email: 'user@blognews.com' } });

  const comments = [
    {
      content: 'Excelente artigo! A IA realmente está mudando o mundo. Gostaria de saber mais sobre as implicações éticas.',
      authorName: 'Carlos Silva',
      authorEmail: 'carlos@email.com',
      isAnonymous: true,
      status: CommentStatus.APPROVED,
      articleId: articles[0]?.id,
    },
    {
      content: 'Muito informativo. A reforma tributária era realmente necessária para simplificar nosso sistema.',
      authorName: 'Ana Costa',
      authorEmail: 'ana@email.com',
      isAnonymous: true,
      status: CommentStatus.APPROVED,
      articleId: articles[1]?.id,
    },
    {
      content: 'Concordo com a análise. As eleições municipais são fundamentais para o desenvolvimento local.',
      authorName: 'Pedro Santos',
      authorEmail: 'pedro@email.com',
      isAnonymous: true,
      status: CommentStatus.APPROVED,
      articleId: articles[2]?.id,
    },
    {
      content: 'Ótimo ponto sobre a sustentabilidade. Precisamos de mais políticas ambientais.',
      authorName: user?.name,
      authorEmail: user?.email,
      authorId: user?.id,
      isAnonymous: false,
      status: CommentStatus.APPROVED,
      articleId: articles[2]?.id,
    },
    {
      content: 'Quando será implementada a reforma? Preciso me preparar para as mudanças.',
      authorName: 'Maria Oliveira',
      authorEmail: 'maria.oliveira@email.com',
      isAnonymous: true,
      status: CommentStatus.PENDING,
      articleId: articles[1]?.id,
    },
  ];

  for (const commentData of comments) {
    if (commentData.articleId) {
      const comment = commentRepository.create(commentData);
      await commentRepository.save(comment);
      console.log(`✅ Comentário criado: ${commentData.content.substring(0, 50)}...`);
    }
  }
}
