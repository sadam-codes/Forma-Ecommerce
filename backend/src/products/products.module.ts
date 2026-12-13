import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { UsersModule } from '../users/users.module.js';
import { Product } from './product-models/product.model.js';
import { ProductImage } from './product-models/product-image.model.js';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';
import { ProductImagesService } from './product-images.service.js';
import { OrderItem } from '../orders/order-models/order-item.model.js';

@Module({
  imports: [SequelizeModule.forFeature([Product, ProductImage, OrderItem]), UsersModule],
  controllers: [ProductsController],
  providers: [ProductsService, ProductImagesService],
})
export class ProductsModule {}
