import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import sharp from 'sharp';
import { AppModule } from '../dist/app.module.js';
import { User } from '../dist/users/user-models/user.model.js';
import { UserSession } from '../dist/users/user-models/user-session.model.js';
import { Product } from '../dist/products/product-models/product.model.js';
import { ProductImage } from '../dist/products/product-models/product-image.model.js';
import { ProductImagesService } from '../dist/products/product-images.service.js';
import { Order } from '../dist/orders/order-models/order.model.js';
import { OrderItem } from '../dist/orders/order-models/order-item.model.js';

const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }));
app.setGlobalPrefix('api/v1');
await app.listen(0, '127.0.0.1');
const base = `${await app.getUrl()}/api/v1`;
const images = [];
let user, product, order;

async function request(method, path, token, body, status = 200) {
  const response = await fetch(base + path, {
    method, headers: { Authorization: `Bearer ${token}`, ...(body instanceof FormData ? {} : { 'Content-Type': 'application/json' }) },
    ...(body ? { body: body instanceof FormData ? body : JSON.stringify(body) } : {}),
  });
  const data = await response.json();
  assert.equal(response.status, status, JSON.stringify(data));
  return data;
}

try {
  user = await User.create({ name: 'Image verification', email: `images-${randomUUID()}@example.com`, passwordHash: 'Test-only unused hash', role: 'admin' });
  const session = await UserSession.create({ userId: user.id, expiresAt: new Date(Date.now() + 3600000) });
  const token = await app.get(JwtService).signAsync({ sub: user.id, sid: session.id });
  const buffer = await sharp({ create: { width: 8, height: 8, channels: 3, background: '#344b3e' } }).png().toBuffer();
  async function upload() {
    const form = new FormData();
    form.append('image', new Blob([buffer], { type: 'image/png' }), 'test.png');
    const { imageUrl } = await request('POST', '/products/images', token, form, 201);
    images.push(imageUrl.split('/').pop());
    return imageUrl;
  }
  const first = await upload();
  const created = await request('POST', '/products', token, { name: 'Image verification', description: 'Temporary image lifecycle verification', category: 'Verification', price: 1, stock: 5, imageUrl: first }, 201);
  product = await Product.findByPk(created.id);
  await request('DELETE', '/products/images/' + images[0], token);
  assert.equal((await fetch(first)).status, 200);
  const second = await upload();
  await request('PUT', '/products/' + product.id, token, { imageUrl: second });
  assert.equal((await fetch(first)).status, 404);
  const stored = await ProductImage.findByPk(images[1]);
  assert.equal((await sharp(stored.data).metadata()).format, 'webp');
  order = await Order.create({ userId: user.id, shippingAddress: 'Temporary verification address', totalAmount: '1.00' });
  await OrderItem.create({ orderId: order.id, productId: product.id, name: product.name, imageUrl: second, quantity: 1, unitPrice: '1.00' });
  await request('DELETE', '/products/' + product.id, token);
  await request('DELETE', '/products/images/' + images[1], token);
  assert.equal((await fetch(second)).status, 200);
  const pending = await upload();
  await ProductImage.update({ createdAt: new Date(Date.now() - 172800000) }, { where: { filename: images[2] }, silent: true });
  await app.get(ProductImagesService).cleanupUnused();
  assert.equal((await fetch(pending)).status, 404);
  assert.equal((await fetch(second)).status, 200);
  const recent = await upload();
  await app.get(ProductImagesService).cleanupUnused();
  assert.equal((await fetch(recent)).status, 200);
  await order.destroy();
  await request('DELETE', '/products/images/' + images[1], token);
  assert.equal((await fetch(second)).status, 404);
  console.log('PASS: image bytes, safe replacement, referenced image protection, product deletion, order history preservation, abandoned upload cleanup and grace period.');
} finally {
  try {
    if (order) await order.destroy();
    if (product) await product.destroy();
    if (user) await user.destroy();
    if (images.length) await ProductImage.destroy({ where: { filename: images } });
  } finally { await app.close(); }
}
