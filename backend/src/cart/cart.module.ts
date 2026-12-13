import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { UsersModule } from '../users/users.module.js';
import { User } from '../users/user-models/user.model.js';
import { Product } from '../products/product-models/product.model.js';
import { Cart } from './cart-models/cart.model.js';
import { CartItem } from './cart-models/cart-item.model.js';
import { CartController } from './cart.controller.js';
import { CartService } from './cart.service.js';

@Module({
  imports: [UsersModule, SequelizeModule.forFeature([Cart, CartItem, Product, User])],
  controllers: [CartController],
  providers: [CartService],
})
export class CartModule {}
