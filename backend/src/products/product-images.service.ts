import { BadRequestException, Injectable, NotFoundException, StreamableFile } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ProductImage } from './product-models/product-image.model.js';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { Op } from 'sequelize';
import type { Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Product } from './product-models/product.model.js';
import { OrderItem } from '../orders/order-models/order-item.model.js';

@Injectable()
export class ProductImagesService {
  constructor(
    @InjectModel(ProductImage) private readonly images: typeof ProductImage,
    @InjectModel(Product) private readonly products: typeof Product,
    @InjectModel(OrderItem) private readonly orderItems: typeof OrderItem,
    private readonly database: Sequelize,
  ) {}

  private filename(url?: string | null) {
    return url?.match(/\/api\/v1\/products\/images\/([a-f0-9-]{36}\.webp)$/)?.[1];
  }

  async lock(url: string | null | undefined, transaction: Transaction, required = true) {
    const filename = this.filename(url);
    if (filename && !await this.images.findByPk(filename, { attributes: ['filename'], transaction, lock: transaction.LOCK.UPDATE }) && required) {
      throw new BadRequestException('This image has expired. Please upload it again.');
    }
  }

  async removeUnused(url: string | null | undefined, transaction: Transaction) {
    const filename = this.filename(url);
    if (!filename) return;
    const image = await this.images.findByPk(filename, { attributes: ['filename'], transaction, lock: transaction.LOCK.UPDATE });
    if (!image) return;
    const where = { imageUrl: { [Op.endsWith]: `/api/v1/products/images/${filename}` } };
    if (await this.products.count({ where, transaction }) || await this.orderItems.count({ where, transaction })) return;
    await image.destroy({ transaction });
  }

  async cleanupUnused() {
    let cursor = '';
    while (true) {
      const pending = await this.images.findAll({
        attributes: ['filename'],
        where: { createdAt: { [Op.lt]: new Date(Date.now() - 86400000) }, filename: { [Op.gt]: cursor } },
        order: [['filename', 'ASC']], limit: 100,
      });
      if (!pending.length) return;
      for (const image of pending) await this.discard(image.filename);
      cursor = pending[pending.length - 1]!.filename;
    }
  }

  discard(filename: string) {
    if (!/^[a-f0-9-]{36}\.webp$/.test(filename)) throw new NotFoundException('Image not found.');
    return this.database.transaction(transaction => this.removeUnused(`/api/v1/products/images/${filename}`, transaction));
  }

  async upload(file?: Express.Multer.File) {
    if (!file) throw new BadRequestException('Choose a product image.');
    let image: Buffer;
    try {
      const source = sharp(file.buffer, { limitInputPixels: 25000000 });
      const metadata = await source.metadata();
      if (!['jpeg', 'png', 'webp'].includes(metadata.format ?? '')) throw new Error('Unsupported image');
      image = await source.rotate().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
    } catch {
      throw new BadRequestException('Choose a valid JPG, PNG, or WebP image up to 25 megapixels.');
    }
    const filename = `${randomUUID()}.webp`;
    await this.images.create({ filename, data: image });
    return filename;
  }

  async find(filename: string) {
    if (!/^[a-f0-9-]{36}\.webp$/.test(filename)) throw new NotFoundException('Image not found.');
    const image = await this.images.findByPk(filename);
    if (!image) throw new NotFoundException('Image not found.');
    return new StreamableFile(image.data, { type: 'image/webp' });
  }
}
