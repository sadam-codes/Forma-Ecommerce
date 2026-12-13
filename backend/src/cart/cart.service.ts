import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import type { Transaction } from 'sequelize';
import { Cart } from './cart-models/cart.model.js';
import { CartItem } from './cart-models/cart-item.model.js';
import { Product } from '../products/product-models/product.model.js';
import { User } from '../users/user-models/user.model.js';
import { AddCartItemDto } from './cart-dtos/add-cart-item.dto.js';
import type { CartResponse } from './cart-response.js';

import { formatMoney } from '../common/money.js';

@Injectable()
export class CartService {
  constructor(
    private readonly database: Sequelize,
    @InjectModel(Cart) private readonly carts: typeof Cart,
    @InjectModel(CartItem) private readonly items: typeof CartItem,
    @InjectModel(Product) private readonly products: typeof Product,
    @InjectModel(User) private readonly users: typeof User,
  ) {}

  async find(userId: string, transaction?: Transaction): Promise<CartResponse> {
    const cart = await this.carts.findOne({ where: { userId }, transaction });
    const rows = cart ? await this.items.findAll({ where: { cartId: cart.id }, include: [Product], order: [['id', 'ASC']], transaction }) : [];
    let subtotal = 0n;
    const items = rows.map(item => {
      const product = item.product!;
      const lineTotal = BigInt(Math.round(product.price * 100)) * BigInt(item.quantity);
      subtotal += lineTotal;
      return { id: item.id, product, quantity: item.quantity, lineTotal: formatMoney(lineTotal), available: item.quantity <= product.stock };
    });
    return { id: cart?.id ?? null, items, totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0), subtotal: formatMoney(subtotal) };
  }

  private async change(userId: string, action: (cart: Cart, transaction: Transaction) => Promise<void>) {
    return this.database.transaction(async transaction => {
      await this.users.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
      const [cart] = await this.carts.findOrCreate({ where: { userId }, transaction });
      await action(cart, transaction);
      return this.find(userId, transaction);
    });
  }

  private async checkStock(productId: string, quantity: number, transaction: Transaction) {
    const product = await this.products.findByPk(productId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!product) throw new NotFoundException('Product not found.');
    if (quantity > product.stock) throw new ConflictException(`Only ${product.stock} items of ${product.name} are available. Refresh your cart and update the quantity.`);
  }

  add(userId: string, dto: AddCartItemDto) {
    return this.change(userId, async (cart, transaction) => {
      const item = await this.items.findOne({ where: { cartId: cart.id, productId: dto.productId }, transaction });
      const quantity = (item?.quantity ?? 0) + dto.quantity;
      await this.checkStock(dto.productId, quantity, transaction);
      if (item) await item.update({ quantity }, { transaction });
      else await this.items.create({ cartId: cart.id, productId: dto.productId, quantity }, { transaction });
    });
  }

  update(userId: string, itemId: string, quantity: number) {
    return this.change(userId, async (cart, transaction) => {
      const item = await this.items.findOne({ where: { id: itemId, cartId: cart.id }, transaction });
      if (!item) throw new NotFoundException('Cart item not found.');
      await this.checkStock(item.productId, quantity, transaction);
      await item.update({ quantity }, { transaction });
    });
  }

  remove(userId: string, itemId: string) {
    return this.change(userId, async (cart, transaction) => {
      const removed = await this.items.destroy({ where: { id: itemId, cartId: cart.id }, transaction });
      if (!removed) throw new NotFoundException('Cart item not found.');
    });
  }
}
