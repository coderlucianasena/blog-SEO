import { DataSource } from 'typeorm';
import { Category } from '../../articles/entities/category.entity';

export async function seedCategories(dataSource: DataSource): Promise<void> {
  const categoryRepository = dataSource.getRepository(Category);

  const categories = [
    {
      name: 'Tecnologia',
      description: 'Últimas notícias e tendências em tecnologia',
      color: '#3B82F6',
      isActive: true,
    },
    {
      name: 'Política',
      description: 'Notícias políticas e análises',
      color: '#EF4444',
      isActive: true,
    },
    {
      name: 'Economia',
      description: 'Mercados financeiros e economia',
      color: '#10B981',
      isActive: true,
    },
    {
      name: 'Esportes',
      description: 'Notícias esportivas e resultados',
      color: '#F59E0B',
      isActive: true,
    },
    {
      name: 'Cultura',
      description: 'Arte, música, cinema e literatura',
      color: '#8B5CF6',
      isActive: true,
    },
    {
      name: 'Saúde',
      description: 'Notícias sobre saúde e bem-estar',
      color: '#06B6D4',
      isActive: true,
    },
  ];

  for (const categoryData of categories) {
    const existingCategory = await categoryRepository.findOne({ where: { name: categoryData.name } });
    if (!existingCategory) {
      const category = categoryRepository.create(categoryData);
      await categoryRepository.save(category);
      console.log(`✅ Categoria criada: ${categoryData.name}`);
    } else {
      console.log(`⚠️  Categoria já existe: ${categoryData.name}`);
    }
  }
}
