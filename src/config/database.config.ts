import { registerAs } from '@nestjs/config';

export default registerAs('database', () => ({
  host: process.env.DB_HOST || 'localhost',
  port: Number.parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'Abcd@123',
  database: process.env.DB_NAME || 'nestjs',
  synchronize: process.env.DB_SYNC === 'true',
  autoLoadEntities: process.env.AUTO_LOAD === 'true',
}));
