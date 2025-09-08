import { DataSource } from 'typeorm';
import { Article, ArticleStatus } from '../../articles/entities/article.entity';
import { Category } from '../../articles/entities/category.entity';
import { Tag } from '../../articles/entities/tag.entity';
import { User } from '../../users/entities/user.entity';

export async function seedArticles(dataSource: DataSource): Promise<void> {
  const articleRepository = dataSource.getRepository(Article);
  const categoryRepository = dataSource.getRepository(Category);
  const tagRepository = dataSource.getRepository(Tag);
  const userRepository = dataSource.getRepository(User);

  // Get authors
  const joao = await userRepository.findOne({ where: { email: 'joao@blognews.com' } });
  const maria = await userRepository.findOne({ where: { email: 'maria@blognews.com' } });

  // Get categories
  const techCategory = await categoryRepository.findOne({ where: { name: 'Tecnologia' } });
  const politicsCategory = await categoryRepository.findOne({ where: { name: 'Política' } });
  const economyCategory = await categoryRepository.findOne({ where: { name: 'Economia' } });

  const articles = [
    {
      title: 'Inteligência Artificial: O Futuro da Tecnologia',
      content: `
        <p>A inteligência artificial está revolucionando diversos setores da economia e da sociedade. 
        Desde assistentes virtuais até carros autônomos, a IA está se tornando parte integrante do nosso dia a dia.</p>
        
        <p>Neste artigo, exploramos as principais tendências e aplicações da IA, incluindo:</p>
        <ul>
          <li>Machine Learning e Deep Learning</li>
          <li>Aplicações em saúde e medicina</li>
          <li>Impacto no mercado de trabalho</li>
          <li>Questões éticas e regulamentação</li>
        </ul>
        
        <p>O futuro da IA promete transformações ainda mais profundas, com avanços em áreas como 
        processamento de linguagem natural, visão computacional e robótica avançada.</p>
      `,
      excerpt: 'A inteligência artificial está revolucionando diversos setores da economia e da sociedade. Desde assistentes virtuais até carros autônomos...',
      featuredImage: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=400&fit=crop',
      status: ArticleStatus.PUBLISHED,
      authorId: joao?.id,
      categoryId: techCategory?.id,
      publishedAt: new Date(),
      viewCount: 1250,
      likeCount: 89,
      commentCount: 12,
    },
    {
      title: 'Reforma Tributária: Impactos na Economia Brasileira',
      content: `
        <p>A nova reforma tributária aprovada pelo Congresso Nacional promete simplificar o sistema 
        de impostos e reduzir a burocracia para empresas e consumidores.</p>
        
        <p>Principais mudanças incluem:</p>
        <ul>
          <li>Unificação de impostos federais</li>
          <li>Redução da carga tributária para pequenas empresas</li>
          <li>Novo sistema de cobrança digital</li>
          <li>Incentivos para investimentos em tecnologia</li>
        </ul>
        
        <p>Especialistas estimam que a reforma pode gerar um crescimento de 2% no PIB nos próximos 
        cinco anos, além de criar mais de 500 mil empregos formais.</p>
      `,
      excerpt: 'A nova reforma tributária aprovada pelo Congresso Nacional promete simplificar o sistema de impostos e reduzir a burocracia...',
      featuredImage: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=400&fit=crop',
      status: ArticleStatus.PUBLISHED,
      authorId: maria?.id,
      categoryId: economyCategory?.id,
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      viewCount: 890,
      likeCount: 45,
      commentCount: 8,
    },
    {
      title: 'Eleições 2024: Panorama Político Atual',
      content: `
        <p>Com as eleições municipais se aproximando, o cenário político brasileiro apresenta 
        novas dinâmicas e desafios para os candidatos e eleitores.</p>
        
        <p>Análise dos principais temas em debate:</p>
        <ul>
          <li>Saúde pública e pandemia</li>
          <li>Educação e tecnologia</li>
          <li>Infraestrutura urbana</li>
          <li>Sustentabilidade e meio ambiente</li>
        </ul>
        
        <p>Pesquisas recentes mostram que os eleitores estão priorizando questões práticas 
        e soluções concretas para os problemas locais.</p>
      `,
      excerpt: 'Com as eleições municipais se aproximando, o cenário político brasileiro apresenta novas dinâmicas e desafios...',
      featuredImage: 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&h=400&fit=crop',
      status: ArticleStatus.PUBLISHED,
      authorId: maria?.id,
      categoryId: politicsCategory?.id,
      publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      viewCount: 2100,
      likeCount: 156,
      commentCount: 23,
    },
  ];

  for (const articleData of articles) {
    const existingArticle = await articleRepository.findOne({ where: { title: articleData.title } });
    if (!existingArticle) {
      const article = articleRepository.create(articleData);
      const savedArticle = await articleRepository.save(article);

      // Add tags based on article content
      const tags = getTagsForArticle(articleData.title, articleData.content);
      for (const tagName of tags) {
        const tag = tagRepository.create({
          name: tagName,
          articleId: savedArticle.id,
        });
        await tagRepository.save(tag);
      }

      console.log(`✅ Artigo criado: ${articleData.title}`);
    } else {
      console.log(`⚠️  Artigo já existe: ${articleData.title}`);
    }
  }
}

function getTagsForArticle(title: string, content: string): string[] {
  const text = (title + ' ' + content).toLowerCase();
  const tags: string[] = [];

  if (text.includes('inteligência artificial') || text.includes('ia') || text.includes('machine learning')) {
    tags.push('Inteligência Artificial', 'Tecnologia', 'Inovação');
  }
  if (text.includes('reforma') || text.includes('tributária') || text.includes('impostos')) {
    tags.push('Reforma Tributária', 'Economia', 'Política');
  }
  if (text.includes('eleições') || text.includes('política') || text.includes('candidatos')) {
    tags.push('Eleições', 'Política', 'Democracia');
  }
  if (text.includes('tecnologia') || text.includes('digital')) {
    tags.push('Tecnologia', 'Digital');
  }
  if (text.includes('economia') || text.includes('mercado') || text.includes('pib')) {
    tags.push('Economia', 'Mercado');
  }

  return [...new Set(tags)]; // Remove duplicates
}
