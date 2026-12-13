import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppModule } from '../dist/app.module.js';
import { User } from '../dist/users/user-models/user.model.js';
import { Product } from '../dist/products/product-models/product.model.js';
import { Cart } from '../dist/cart/cart-models/cart.model.js';
import { Order } from '../dist/orders/order-models/order.model.js';

const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }));
app.setGlobalPrefix('api/v1');
await app.listen(0, '127.0.0.1');
const base = `${await app.getUrl()}/api/v1`;
const users = [], products = [];
const address = { shippingAddress: 'Assessment Customer, 12 Main Street, Lahore 54000, Pakistan' };

async function call(method, path, body, token, status = 200) {
  const response = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const data = await response.json();
  assert.equal(response.status, status, JSON.stringify(data));
  return data;
}

try {
  const tokens = [];
  for (let i = 0; i < 2; i++) {
    const credentials = { email: `checkout-${randomUUID()}@example.com`, password: `Secure-${randomUUID()}!` };
    users.push(await call('POST', '/users/signup', { name: 'Assessment Customer', ...credentials }, null, 201));
    tokens.push((await call('POST', '/users/login', credentials, null, 200)).accessToken);
  }
  for (const price of [0.10, 0.20]) products.push(await Product.create({ name: `Assessment ${randomUUID()}`, description: 'Temporary checkout verification', category: 'Assessment verification', price, stock: 5 }));
  const [first, second] = products;
  const [token, other] = tokens;
  const jwt = app.get(JwtService);
  for (const path of ['/users', '/cart', '/orders']) await call('GET', path, null, null, 401);
  await call('GET', '/cart', null, 'invalid-token', 401);
  await call('GET', '/cart', null, await jwt.signAsync({ sub: users[0].id }, { expiresIn: -1 }), 401);
  await call('GET', '/users', null, token, 403);
  await call('GET', `/users/${users[1].id}`, null, token, 403);
  const profile = await call('GET', `/users/${users[0].id}`, null, token);
  assert.equal(profile.passwordHash, undefined);
  assert.equal(profile.password, undefined);
  const stored = await User.unscoped().findByPk(users[0].id);
  assert.match(stored.passwordHash, /^\$2[aby]\$12\$/);
  await call('POST', '/users/signup', { name: 'Invalid admin', email: `invalid-${randomUUID()}@example.com`, password: 'StrongPassword123!', role: 'admin' }, null, 400);
  await call('POST', '/users/login', { email: users[0].email, password: 'wrong-password' }, null, 401);
  await call('POST', '/users/login', { email: "' OR 1=1 --", password: 'wrong-password' }, null, 400);
  await call('GET', '/products?sort=invalid', null, null, 400);
  await call('GET', '/products?limit=101', null, null, 400);
  await call('GET', '/products/not-a-uuid', null, null, 400);
  const injectionSearch = await call('GET', `/products?search=${encodeURIComponent("' OR 1=1 --")}`);
  assert.equal(injectionSearch.total, 0);
  await call('POST', '/products', {}, token, 403);
  await call('PUT', `/products/${first.id}`, { stock: 999 }, token, 403);
  await call('DELETE', `/products/${first.id}`, null, token, 403);
  await call('POST', '/products/images', {}, token, 403);
  await call('GET', `/products/${first.id}`);
  await User.update({ role: 'admin' }, { where: { id: users[1].id } });
  const created = await call('POST', '/products', { name: `Admin verification ${randomUUID()}`, description: 'Temporary admin CRUD check', category: 'Assessment verification', price: 1, stock: 2 }, other, 201);
  products.push(await Product.findByPk(created.id));
  const changed = await call('PUT', `/products/${created.id}`, { stock: 3, expectedStock: 2 }, other);
  assert.equal(changed.stock, 3);
  await call('PUT', '/products/' + created.id, { stock: 9 }, other, 400);
  await call('PUT', '/products/' + created.id, { stock: 9, expectedStock: 2 }, other, 409);
  const renamed = await call('PUT', '/products/' + created.id, { name: 'Renamed without changing stock' }, other);
  assert.equal(renamed.stock, 3);
  const stockEdits = await Promise.all([4, 5].map(stock => fetch(`${base}/products/${created.id}`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${other}` },
    body: JSON.stringify({ stock, expectedStock: 3 }),
  })));
  assert.deepEqual(stockEdits.map(response => response.status).sort((a, b) => a - b), [200, 409]);
  await call('DELETE', `/products/${created.id}`, null, other);
  products.pop();
  await call('GET', `/products/${created.id}`, null, null, 404);
  await User.update({ role: 'user' }, { where: { id: users[1].id } });
  await call('GET', '/orders', null, null, 401);
  for (const query of ['page=0', 'limit=101', 'sort=invalid']) await call('GET', '/orders?' + query, null, token, 400);
  await call('POST', '/orders/checkout', address, null, 401);
  await call('POST', '/orders/checkout', address, token, 400);
  await call('POST', '/orders/checkout', { shippingAddress: '  ' }, token, 400);
  await call('POST', '/orders/checkout', { ...address, totalAmount: '0.01', userId: users[1].id }, token, 400);
  for (const product of products) await call('POST', '/cart/items', { productId: product.id, quantity: 2 }, token, 201);
  assert.equal((await call('GET', '/cart', null, token)).subtotal, '0.60');
  const cart = await call('GET', '/cart', null, token);
  await call('PATCH', `/cart/items/${cart.items[0].id}`, { quantity: 1 }, other, 404);
  await call('DELETE', `/cart/items/${cart.items[0].id}`, null, other, 404);
  await call('PATCH', `/cart/items/${cart.items[0].id}`, { quantity: 0 }, token, 400);
  await call('PATCH', `/cart/items/${cart.items[0].id}`, { quantity: 999 }, token, 409);
  await call('PATCH', `/cart/items/${cart.items[0].id}`, { quantity: 1 }, token);
  await call('POST', '/cart/items', { productId: cart.items[0].product.id, quantity: 1 }, token, 201);
  assert.equal((await call('GET', '/cart', null, token)).items.length, 2);
  await call('POST', '/cart/items', { productId: first.id, quantity: 1, userId: users[1].id }, token, 400);
  const search = await call('GET', `/products?search=${encodeURIComponent(first.name)}&category=Assessment%20verification&page=1&limit=12`);
  assert.equal(search.products[0].id, first.id);

  Order.addHook('beforeCreate', 'checkout-failure', () => { throw new Error('Intentional rollback verification'); });
  try { await call('POST', '/orders/checkout', address, token, 500); }
  finally { Order.removeHook('beforeCreate', 'checkout-failure'); }
  assert.equal((await first.reload()).stock, 5);
  assert.equal((await second.reload()).stock, 5);
  assert.equal((await call('GET', '/cart', null, token)).totalQuantity, 4);
  assert.equal((await call('GET', '/orders', null, token)).total, 0);

  await second.update({ stock: 1 });
  await call('POST', '/orders/checkout', address, token, 409);
  assert.equal((await first.reload()).stock, 5);
  assert.equal((await call('GET', '/cart', null, token)).totalQuantity, 4);
  await second.update({ stock: 5 });

  const duplicate = await Promise.all([1, 2].map(() => fetch(base + '/orders/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(address) })));
  assert.deepEqual(duplicate.map(response => response.status).sort((a, b) => a - b), [201, 400]);
  const order = await duplicate.find(response => response.status === 201).json();
  assert.equal(order.totalAmount, '0.60');
  assert.equal(order.items.length, 2);
  assert.equal((await first.reload()).stock, 3);
  assert.equal((await second.reload()).stock, 3);
  assert.equal((await call('GET', '/cart', null, token)).items.length, 0);
  assert.equal((await call('GET', '/orders', null, token)).total, 1);
  await call('GET', `/orders/${order.id}`, null, other, 404);
  await call('GET', `/orders/${order.id}`, null, null, 401);

  await first.update({ stock: 1 });
  for (const accessToken of tokens) await call('POST', '/cart/items', { productId: first.id, quantity: 1 }, accessToken, 201);
  const competing = await Promise.all(tokens.map(accessToken => fetch(base + '/orders/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` }, body: JSON.stringify(address) })));
  assert.deepEqual(competing.map(response => response.status).sort((a, b) => a - b), [201, 409]);
  assert.equal((await first.reload()).stock, 0);
  const paged = await call('GET', '/orders?page=1&limit=1&sort=total-low', null, token);
  assert.equal(paged.orders.length, 1);
  assert.ok(paged.total >= 1);
  assert.equal(paged.totalPages, paged.total);
  const outsider = await call('GET', '/orders?page=1&limit=1', null, other);
  assert.ok(outsider.orders.every(item => item.id !== order.id));

  await first.update({ price: 99, name: 'Changed after purchase' });
  await first.destroy();
  const saved = await call('GET', `/orders/${order.id}`, null, token);
  assert.equal(saved.totalAmount, '0.60');
  assert.equal(saved.items.find(item => item.productId === null).unitPrice, '0.10');
  assert.notEqual(saved.items.find(item => item.productId === null).name, 'Changed after purchase');
  const loginStatuses = [];
  for (let attempt = 0; attempt < 6; attempt++) {
    const response = await fetch(base + '/users/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: users[0].email, password: 'wrong-password' }) });
    assert.ok([401, 429].includes(response.status));
    loginStatuses.push(response.status);
  }
  assert.equal(loginStatuses.at(-1), 429);
  await call('POST', '/users/logout', null, token);
  for (const path of ['/cart', '/orders', `/users/${users[0].id}`]) {
    await call('GET', path, null, token, 401);
  }
  await call('GET', '/cart', null, other);
  console.log('PASS: authentication, password hashing, expired/invalid tokens, role checks, admin CRUD, input validation, injection payloads, cart isolation, server totals, order ownership, rollback, stock limits, duplicate checkout, concurrent customers, saved purchase history and login rate limiting.');
} finally {
  Order.removeHook('beforeCreate', 'checkout-failure');
  try {
    for (const user of users) await User.destroy({ where: { id: user.id } });
    for (const product of products) await product.destroy();
    assert.equal(await Cart.count({ where: { userId: users.map(user => user.id) } }), 0);
    assert.equal(await Order.count({ where: { userId: users.map(user => user.id) } }), 0);
    console.log('Temporary verification records removed.');
  } finally { await app.close(); }
}
