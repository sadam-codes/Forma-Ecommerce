import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomUUID } from 'node:crypto';
import { hash } from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../dist/users/users.service.js';
import { JwtGuard } from '../dist/users/guards/jwt.guard.js';

await test('logout revokes token replay while preserving other sessions for the same user', async () => {
  const user = { id: randomUUID(), role: 'user', name: 'Customer', email: 'customer@example.com', passwordHash: await hash('Password123!', 4) };
  const records = new Map();
  const users = { unscoped() { return this; }, async findOne() { return user; }, async findByPk() { return user; } };
  const sessions = {
    async create(record) { records.set(record.id, record); },
    async destroy({ where }) {
      for (const [id, record] of records) {
        if (record.userId === where.userId && (where.id ? id === where.id : record.expiresAt <= new Date())) records.delete(id);
      }
    },
    async findOne({ where }) {
      const record = records.get(where.id);
      return record?.userId === where.userId && record.expiresAt > new Date() ? record : null;
    },
  };
  const jwt = new JwtService({ secret: 'test-only-session-secret', signOptions: { expiresIn: '1h' } });
  const service = new UsersService(users, sessions, jwt);
  const guard = new JwtGuard(jwt, new Reflector(), users, sessions);
  const authorize = async token => {
    const request = { headers: { authorization: `Bearer ${token}` } };
    const context = { switchToHttp: () => ({ getRequest: () => request }), getHandler: () => authorize, getClass: () => Object };
    await guard.canActivate(context);
    return request;
  };
  const first = await service.login({ email: user.email, password: 'Password123!' });
  const second = await service.login({ email: user.email, password: 'Password123!' });
  assert.notEqual(first.accessToken, second.accessToken);
  const request = await authorize(first.accessToken);
  await service.logout(user.id, request.sessionId);
  await assert.rejects(authorize(first.accessToken), UnauthorizedException);
  await authorize(second.accessToken);
  await assert.rejects(authorize(await jwt.signAsync({ sub: user.id })), UnauthorizedException);
  await assert.rejects(authorize(await jwt.signAsync({ sub: randomUUID(), sid: jwt.decode(second.accessToken).sid })), UnauthorizedException);
  records.get(jwt.decode(second.accessToken).sid).expiresAt = new Date(0);
  await assert.rejects(authorize(second.accessToken), UnauthorizedException);
});
