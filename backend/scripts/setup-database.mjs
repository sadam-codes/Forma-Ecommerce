import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Sequelize } from 'sequelize-typescript';
import { AppModule } from '../dist/app.module.js';
import { DataTypes } from 'sequelize';

const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
try {
  const database = app.get(Sequelize);
  await database.transaction(async transaction => {
    await database.sync({ transaction });
    const images = { tableName: 'product_images', schema: 'public' };
    const columns = await database.getQueryInterface().describeTable(images, { transaction });
    if (!columns.createdAt) {
      await database.getQueryInterface().addColumn(images, 'createdAt', {
        type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW'),
      }, { transaction });
    }
    for (const table of ['users', 'user_sessions', 'products', 'product_images', 'carts', 'cart_items', 'orders', 'order_items']) {
      await database.query(`ALTER TABLE "public"."${table}" ENABLE ROW LEVEL SECURITY`, { transaction });
    }
  });
  console.log('Database tables are ready. Row level security is enabled.');
} finally {
  await app.close();
}
