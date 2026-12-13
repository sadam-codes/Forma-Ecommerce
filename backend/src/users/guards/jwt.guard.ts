import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { InjectModel } from '@nestjs/sequelize';
import { isUUID } from 'class-validator';
import type { Request } from 'express';
import { User } from '../user-models/user.model.js';
import { UserRole } from '../enums/user-role.enum.js';
import { UserSession } from '../user-models/user-session.model.js';
import { Op } from 'sequelize';

export type AuthRequest = Request & { user: { id: string; role: UserRole }; sessionId: string };

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
    @InjectModel(User) private readonly users: typeof User,
    @InjectModel(UserSession) private readonly sessions: typeof UserSession,
  ) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) throw new UnauthorizedException('Login required.');
    let userId: string;
    let sessionId: string;
    try {
      const payload = await this.jwt.verifyAsync(token, { algorithms: ['HS256'] });
      if (typeof payload.sub !== 'string' || !isUUID(payload.sub)) throw new Error('Invalid token');
      if (typeof payload.sid !== 'string' || !isUUID(payload.sid)) throw new Error('Invalid session');
      userId = payload.sub;
      sessionId = payload.sid;
    } catch {
      throw new UnauthorizedException('Invalid or expired token.');
    }
    const session = await this.sessions.findOne({
      where: { id: sessionId, userId, expiresAt: { [Op.gt]: new Date() } },
      attributes: ['id'],
    });
    if (!session) throw new UnauthorizedException('Session expired or signed out.');
    const user = await this.users.findByPk(userId, { attributes: ['id', 'role'] });
    if (!user || !Object.values(UserRole).includes(user.role)) throw new UnauthorizedException('Invalid user.');
    request.user = { id: user.id, role: user.role };
    request.sessionId = sessionId;
    const roles = this.reflector.getAllAndOverride<UserRole[]>('roles', [context.getHandler(), context.getClass()]);
    if (roles && !roles.includes(user.role)) throw new ForbiddenException('Access denied.');
    return true;
  }
}
