import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { createRequire } from 'node:module';

// Keep the PostgreSQL driver visible to Vercel's dependency tracing.
const pg = createRequire(import.meta.url)('pg');

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SequelizeModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const url = new URL(config.getOrThrow<string>('DATABASE_URL'));
        ['sslmode', 'sslcert', 'sslkey', 'sslrootcert'].forEach((key) =>
          url.searchParams.delete(key),
        );
        const ca = config.get<string>('DATABASE_SSL_CA')?.replace(/\\n/g, '\n');

        return {
          dialect: 'postgres' as const,
          dialectModule: pg,
          uri: url.toString(),
          autoLoadModels: true,
          synchronize: false,
          logging: false,
          retryAttempts: 3,
          pool: { min: config.get('VERCEL') ? 0 : 1, max: config.get('VERCEL') ? 2 : 5, idle: 60000, acquire: 10000 },
          dialectOptions: {
            connectionTimeoutMillis: 10000,
            keepAlive: true,
            ssl: {
              rejectUnauthorized:
                config.get('NODE_ENV') === 'production' || !!ca,
              ...(ca ? { ca } : {}),
            },
          },
        };
      },
    }),
  ],
})
export class DatabaseModule {}
