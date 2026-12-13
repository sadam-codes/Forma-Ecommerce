import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import { OrderQueryDto } from './order-dtos/order-query.dto.js';
import { JwtGuard } from '../users/guards/jwt.guard.js';
import type { AuthRequest } from '../users/guards/jwt.guard.js';
import { CheckoutDto } from './order-dtos/checkout.dto.js';
import { OrdersService } from './orders.service.js';

@Controller('orders')
@UseGuards(JwtGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post('checkout')
  checkout(@Req() request: AuthRequest, @Body() dto: CheckoutDto) {
    return this.orders.checkout(request.user.id, dto);
  }

  @Get()
  findAll(@Req() request: AuthRequest, @Query() query: OrderQueryDto) {
    return this.orders.findAll(request.user.id, query);
  }

  @Get(':id')
  findOne(@Req() request: AuthRequest, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.orders.findOne(request.user.id, id);
  }
}
