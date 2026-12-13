import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Sequelize } from 'sequelize-typescript';
import { AppModule } from '../dist/app.module.js';
import { Product } from '../dist/products/product-models/product.model.js';

const products = [
  {
    name: 'Oak Lounge Chair',
    imageUrl: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80',
    description: 'A solid oak lounge chair with a soft upholstered seat for everyday comfort.',
    price: 249.99,
    category: 'Furniture',
    stock: 15,
  },
  {
    name: 'Walnut Coffee Table',
    imageUrl: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=800&q=80',
    description: 'A compact walnut coffee table with rounded edges and a smooth finish.',
    price: 189.99,
    category: 'Furniture',
    stock: 12,
  },
  {
    name: 'Ceramic Table Lamp',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    description: 'A ceramic table lamp with a linen shade for warm, diffused lighting.',
    price: 79.99,
    category: 'Lighting',
    stock: 25,
  },
  {
    name: 'Cotton Throw Blanket',
    imageUrl: 'https://images.unsplash.com/photo-1600369671236-e74521d4b6ad?auto=format&fit=crop&w=800&q=80',
    description: 'A breathable cotton throw with a textured weave for sofas and beds.',
    price: 39.99,
    category: 'Textiles',
    stock: 40,
  },
  {
    name: 'Stoneware Vase',
    imageUrl: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=80',
    description: 'A handcrafted-style stoneware vase with a matte finish for flowers or display.',
    price: 29.99,
    category: 'Decor',
    stock: 30,
  },
];

const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
try {
  const database = app.get(Sequelize);
  await database.transaction(async transaction => {
    for (const product of products) {
      const existing = await Product.findOne({ where: { name: product.name }, transaction });
      if (!existing) await Product.create(product, { transaction });
      else if (!existing.imageUrl) await existing.update({ imageUrl: product.imageUrl }, { transaction });
    }
  });
  console.log('Product seed complete: 5 sample products ensured. Existing products were preserved.');
} finally {
  await app.close();
}
