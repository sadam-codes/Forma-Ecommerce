import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { SignupDto } from './user-dtos/signup.dto.js';
import { UsersService } from './users.service.js';
import { LoginDto } from './user-dtos/login.dto.js';
import { JwtGuard } from './guards/jwt.guard.js';
import type { AuthRequest } from './guards/jwt.guard.js';
import { UserRole } from './enums/user-role.enum.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('signup')
  @UseGuards(ThrottlerGuard)
  signup(@Body() dto: SignupDto) {
    return this.usersService.signup(dto);
  }

  @Post('login')
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  login(@Body() dto: LoginDto) {
    return this.usersService.login(dto);
  }

  @Post('logout')
  @HttpCode(200)
  @UseGuards(JwtGuard)
  logout(@Req() request: AuthRequest) {
    return this.usersService.logout(request.user.id, request.sessionId);
  }

  @Get(':id')
  @UseGuards(JwtGuard)
  findOne(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Req() request: AuthRequest,
  ) {
    return this.usersService.findOne(id, request.user);
  }

  @Get()
  @UseGuards(JwtGuard)
  @SetMetadata('roles', [UserRole.ADMIN])
  findAll() {
    return this.usersService.findAll();
  }
}
