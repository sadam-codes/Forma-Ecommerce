import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../dist/app.module.js';
import { ProductImagesService } from '../dist/products/product-images.service.js';

const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
try {
  await app.get(ProductImagesService).cleanupUnused();
  console.log('Unreferenced images older than 24 hours removed. Order history images preserved.');
} finally {
  await app.close();
}
