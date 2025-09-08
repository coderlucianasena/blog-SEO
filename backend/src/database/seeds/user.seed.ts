import { DataSource } from 'typeorm';
import { User, UserRole } from '../../users/entities/user.entity';

export async function seedUsers(dataSource: DataSource): Promise<void> {
  const userRepository = dataSource.getRepository(User);

  const users = [
    {
      email: 'admin@blognews.com',
      password: 'admin123',
      name: 'Administrador',
      bio: 'Administrador do sistema',
      role: UserRole.ADMIN,
      isActive: true,
    },
    {
      email: 'joao@blognews.com',
      password: 'user123',
      name: 'João Silva',
      bio: 'Jornalista especializado em tecnologia',
      role: UserRole.AUTHOR,
      isActive: true,
    },
    {
      email: 'maria@blognews.com',
      password: 'user123',
      name: 'Maria Santos',
      bio: 'Repórter de política e economia',
      role: UserRole.AUTHOR,
      isActive: true,
    },
    {
      email: 'user@blognews.com',
      password: 'user123',
      name: 'Usuário Comum',
      bio: 'Leitor assíduo do blog',
      role: UserRole.USER,
      isActive: true,
    },
  ];

  for (const userData of users) {
    const existingUser = await userRepository.findOne({ where: { email: userData.email } });
    if (!existingUser) {
      const user = userRepository.create(userData);
      await userRepository.save(user);
      console.log(`✅ Usuário criado: ${userData.email}`);
    } else {
      console.log(`⚠️  Usuário já existe: ${userData.email}`);
    }
  }
}
