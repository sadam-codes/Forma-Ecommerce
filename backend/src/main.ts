import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule, { abortOnError: false });
    const config = app.get(ConfigService);
    const origins = config.get<string>('CORS_ORIGINS')?.split(',').map((origin) => origin.trim()).filter(Boolean);
    if (config.get('VERCEL') && !origins?.length) throw new Error('CORS_ORIGINS is required on Vercel.');
    app.enableCors({
      origin: origins?.length ? origins : ['http://localhost:5173'],
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    });
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      validationError: { target: false, value: false },
    }));
    app.enableShutdownHooks();
    await app.listen(process.env.PORT ?? 3000);
  } catch (error) {
    Logger.error(
      error instanceof Error ? error.message : 'Unknown application startup error.',
      error instanceof Error ? error.stack : undefined,
      'Bootstrap',
    );
    process.exit(1);
  }
}
await bootstrap();
