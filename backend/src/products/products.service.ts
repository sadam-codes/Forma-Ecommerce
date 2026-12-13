import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { CreateProductDto } from './product-dtos/create-product.dto.js';
import { UpdateProductDto } from './product-dtos/update-product.dto.js';
import { Product } from './product-models/product.model.js';
import { Op } from 'sequelize';
import type { OrderItem, WhereOptions } from 'sequelize';
import { ProductQueryDto } from './product-dtos/product-query.dto.js';
import { Sequelize } from 'sequelize-typescript';
import { ProductImagesService } from './product-images.service.js';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product) private readonly products: typeof Product,
    private readonly database: Sequelize,
    private readonly images: ProductImagesService,
  ) {}

  create(dto: CreateProductDto) {
    return this.database.transaction(async transaction => {
      await this.images.lock(dto.imageUrl, transaction);
      return this.products.create(dto, { transaction });
    });
  }

  async findAll(query: ProductQueryDto) {
    const { search, category, page = 1, limit = 48, sort = 'relevant' } = query;
    let where: WhereOptions = {};
    if (search) {
      const pattern = { [Op.iLike]: `%${search.replace(/[\\%_]/g, '\\$&')}%` };
      where = { [Op.or]: [{ name: pattern }, { category: pattern }] };
    }
    if (category) where = { ...where, category };
    const orders: Record<NonNullable<ProductQueryDto['sort']>, OrderItem[]> = {
      relevant: [['createdAt', 'DESC']],
      'price-low': [['price', 'ASC']],
      'price-high': [['price', 'DESC']],
      'name-asc': [['name', 'ASC']],
      'name-desc': [['name', 'DESC']],
    };
    const [{ rows, count }, categories] = await Promise.all([
      this.products.findAndCountAll({ where, limit, offset: (page - 1) * limit, order: [...orders[sort], ['id', 'ASC']] }),
      this.products.findAll({ attributes: ['category'], group: ['category'], order: [['category', 'ASC']] }),
    ]);
    return { products: rows, total: count, page, limit, totalPages: Math.ceil(count / limit), categories: categories.map(product => product.category) };
  }

  async findOne(id: string) {
    const product = await this.products.findByPk(id);
    if (!product) throw new NotFoundException('Product not found.');
    return product;
  }

  async update(id: string, dto: UpdateProductDto) {
    return this.database.transaction(async transaction => {
      const product = await this.products.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!product) throw new NotFoundException('Product not found.');
      const { expectedStock, ...changes } = dto;
      if (changes.stock !== undefined && expectedStock !== product.stock) {
        throw new ConflictException('Stock changed while you were editing. Reopen the product and try again.');
      }
      const oldImage = product.imageUrl;
      if (changes.imageUrl !== undefined && changes.imageUrl !== oldImage) {
        const images = [oldImage, changes.imageUrl].sort((a, b) => (a?.split('/').pop() ?? '').localeCompare(b?.split('/').pop() ?? ''));
        for (const url of new Set(images)) {
          await this.images.lock(url, transaction, url === changes.imageUrl);
        }
      }
      await product.update(changes, { transaction });
      if (oldImage !== product.imageUrl) await this.images.removeUnused(oldImage, transaction);
      return product;
    });
  }

  async remove(id: string) {
    await this.database.transaction(async transaction => {
      const product = await this.products.findByPk(id, { transaction, lock: transaction.LOCK.UPDATE });
      if (!product) throw new NotFoundException('Product not found.');
      await product.destroy({ transaction });
      await this.images.removeUnused(product.imageUrl, transaction);
    });
    return { message: 'Product deleted.' };
  }
}
