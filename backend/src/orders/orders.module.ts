import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { UsersModule } from '../users/users.module.js';
import { User } from '../users/user-models/user.model.js';
import { Product } from '../products/product-models/product.model.js';
import { Cart } from '../cart/cart-models/cart.model.js';
import { CartItem } from '../cart/cart-models/cart-item.model.js';
import { Order } from './order-models/order.model.js';
import { OrderItem } from './order-models/order-item.model.js';
import { OrdersService } from './orders.service.js';
import { OrdersController } from './orders.controller.js';

@Module({
  imports: [UsersModule, SequelizeModule.forFeature([User, Product, Cart, CartItem, Order, OrderItem])],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
