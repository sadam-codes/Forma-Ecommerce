import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ThrottlerModule } from '@nestjs/throttler';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { User } from './user-models/user.model.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtGuard } from './guards/jwt.guard.js';
import { UserSession } from './user-models/user-session.model.js';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1h', algorithm: 'HS256' },
      }),
    }),
    SequelizeModule.forFeature([User, UserSession]),
    ThrottlerModule.forRoot({ throttlers: [{ ttl: 60000, limit: 5 }] }),
  ],
  controllers: [UsersController],
  providers: [UsersService, JwtGuard],
  exports: [JwtGuard, JwtModule, SequelizeModule],
})
export class UsersModule {}
