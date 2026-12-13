import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { compare, hash } from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { Op, UniqueConstraintError } from 'sequelize';
import { randomUUID } from 'node:crypto';
import { UserSession } from './user-models/user-session.model.js';
import { SignupDto } from './user-dtos/signup.dto.js';
import { User } from './user-models/user.model.js';
import { UserRole } from './enums/user-role.enum.js';
import { LoginDto } from './user-dtos/login.dto.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User) private readonly users: typeof User,
    @InjectModel(UserSession) private readonly sessions: typeof UserSession,
    private readonly jwt: JwtService,
  ) {}

  async signup({
    name,
    email,
    password,
  }: SignupDto): Promise<{
    id: string;
    name: string;
    email: string;
    role: UserRole;
    createdAt: Date;
  }> {
    try {
      const passwordHash = await hash(password, 12);
      const user = await this.users.create({
        name,
        email,
        passwordHash,
        role: UserRole.USER,
      });
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      };
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        throw new ConflictException('Email is already registered.');
      }
      throw error;
    }
  }

  async login({ email, password }: LoginDto) {
    const user = await this.users.unscoped().findOne({ where: { email } });
    if (!user || !(await compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    const sessionId = randomUUID();
    const accessToken = await this.jwt.signAsync({ sub: user.id, sid: sessionId });
    const { exp: expiresAt } = this.jwt.decode<{ exp: number }>(accessToken);
    await this.sessions.destroy({ where: { userId: user.id, expiresAt: { [Op.lte]: new Date() } } });
    await this.sessions.create({ id: sessionId, userId: user.id, expiresAt: new Date(expiresAt * 1000) });
    return {
      accessToken,
      user: {
        id: String(user.id),
        name: user.name,
        email: user.email,
        role: user.role as UserRole,
      },
    };
  }


  async logout(userId: string, sessionId: string) {
    await this.sessions.destroy({ where: { id: sessionId, userId } });
    return { message: 'Signed out successfully.' };
  }

  async findOne(id: string, currentUser: { id: string; role: UserRole }) {
    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== id.toLowerCase()) {
      throw new ForbiddenException('You can only view your own profile.');
    }
    const user = await this.users.findByPk(id, {
      attributes: ['id', 'name', 'email', 'role', 'createdAt'],
    });
    if (!user) throw new NotFoundException('User not found.');
    return user;
  }

  findAll() {
    return this.users.findAll({
      attributes: ['id', 'name', 'email', 'role', 'createdAt'],
      order: [['createdAt', 'DESC']],
    });
  }
}
