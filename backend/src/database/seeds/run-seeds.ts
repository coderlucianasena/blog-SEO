import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from '../../users/entities/user.entity';
import { Article } from '../../articles/entities/article.entity';
import { Category } from '../../articles/entities/category.entity';
import { Tag } from '../../articles/entities/tag.entity';
import { Comment } from '../../comments/entities/comment.entity';
import { seedUsers } from './user.seed';
import { seedCategories } from './category.seed';
import { seedArticles } from './article.seed';
import { seedComments } from './comment.seed';

// Load environment variables
config();

async function runSeeds() {
  console.log('🌱 Iniciando seeds do banco de dados...\n');

  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'blog_platform',
    entities: [User, Article, Category, Tag, Comment],
    synchronize: true,
    logging: false,
  });

  try {
    await dataSource.initialize();
    console.log('✅ Conexão com banco de dados estabelecida\n');

    // Run seeds in order
    await seedUsers(dataSource);
    console.log('');
    
    await seedCategories(dataSource);
    console.log('');
    
    await seedArticles(dataSource);
    console.log('');
    
    await seedComments(dataSource);
    console.log('');

    console.log('🎉 Seeds executados com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao executar seeds:', error);
    process.exit(1);
  } finally {
    await dataSource.destroy();
  }
}

runSeeds();
