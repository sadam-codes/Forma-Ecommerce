import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Cart } from '../cart/cart-models/cart.model.js';
import { CartItem } from '../cart/cart-models/cart-item.model.js';
import { Product } from '../products/product-models/product.model.js';
import { User } from '../users/user-models/user.model.js';
import { Order } from './order-models/order.model.js';
import { OrderItem } from './order-models/order-item.model.js';
import { CheckoutDto } from './order-dtos/checkout.dto.js';
import { OrderQueryDto } from './order-dtos/order-query.dto.js';
import type { OrderItem as SortOrder } from 'sequelize';

import { formatMoney } from '../common/money.js';

@Injectable()
export class OrdersService {
  constructor(
    private readonly database: Sequelize,
    @InjectModel(Order) private readonly orders: typeof Order,
    @InjectModel(OrderItem) private readonly orderItems: typeof OrderItem,
    @InjectModel(Cart) private readonly carts: typeof Cart,
    @InjectModel(CartItem) private readonly cartItems: typeof CartItem,
    @InjectModel(Product) private readonly products: typeof Product,
    @InjectModel(User) private readonly users: typeof User,
  ) {}

  checkout(userId: string, dto: CheckoutDto): Promise<Order> {
    return this.database.transaction(async transaction => {
      await this.users.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
      const cart = await this.carts.findOne({ where: { userId }, transaction });
      const items = cart ? await this.cartItems.findAll({ where: { cartId: cart.id }, order: [['productId', 'ASC']], transaction }) : [];
      if (!items.length) throw new BadRequestException('Your cart is empty.');

      let total = 0n;
      const lines: { productId: string; name: string; imageUrl: string | null; quantity: number; unitPrice: string }[] = [];
      for (const item of items) {
        const product = await this.products.findByPk(item.productId, { transaction, lock: transaction.LOCK.UPDATE });
        if (!product || product.stock < item.quantity) throw new ConflictException(`${product?.name ?? 'A product'} is no longer available in the requested quantity. Update your cart.`);
        const cents = BigInt(Math.round(product.price * 100));
        total += cents * BigInt(item.quantity);
        lines.push({ productId: product.id, name: product.name, imageUrl: product.imageUrl, quantity: item.quantity, unitPrice: formatMoney(cents) });
        await product.update({ stock: product.stock - item.quantity }, { transaction });
      }

      const order = await this.orders.create({ userId, shippingAddress: dto.shippingAddress, totalAmount: formatMoney(total) }, { transaction });
      await this.orderItems.bulkCreate(lines.map(line => ({ ...line, orderId: order.id })), { transaction, validate: true });
      await this.cartItems.destroy({ where: { cartId: cart!.id }, transaction });
      return order.reload({ include: [OrderItem], transaction });
    });
  }

  async findAll(userId: string, { page, limit, sort }: OrderQueryDto) {
    const sorting: Record<OrderQueryDto['sort'], SortOrder[]> = {
      newest: [['createdAt', 'DESC']],
      oldest: [['createdAt', 'ASC']],
      'total-low': [['totalAmount', 'ASC']],
      'total-high': [['totalAmount', 'DESC']],
    };
    const { rows, count } = await this.orders.findAndCountAll({
      where: { userId }, include: [{ model: OrderItem, separate: true }],
      limit, offset: (page - 1) * limit, order: [...sorting[sort], ['id', 'DESC']],
    });
    return { orders: rows, total: count, page, limit, totalPages: Math.ceil(count / limit) };
  }

  async findOne(userId: string, id: string): Promise<Order> {
    const order = await this.orders.findOne({ where: { id, userId }, include: [OrderItem] });
    if (!order) throw new NotFoundException('Order not found.');
    return order;
  }
}
