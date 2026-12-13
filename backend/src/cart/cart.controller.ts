import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtGuard } from '../users/guards/jwt.guard.js';
import type { AuthRequest } from '../users/guards/jwt.guard.js';
import { CartService } from './cart.service.js';
import { AddCartItemDto } from './cart-dtos/add-cart-item.dto.js';
import { UpdateCartItemDto } from './cart-dtos/update-cart-item.dto.js';

@Controller('cart')
@UseGuards(JwtGuard)
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  find(@Req() request: AuthRequest) {
    return this.cart.find(request.user.id);
  }

  @Post('items')
  add(@Req() request: AuthRequest, @Body() dto: AddCartItemDto) {
    return this.cart.add(request.user.id, dto);
  }

  @Patch('items/:itemId')
  update(@Req() request: AuthRequest, @Param('itemId', new ParseUUIDPipe()) itemId: string, @Body() dto: UpdateCartItemDto) {
    return this.cart.update(request.user.id, itemId, dto.quantity);
  }

  @Delete('items/:itemId')
  remove(@Req() request: AuthRequest, @Param('itemId', new ParseUUIDPipe()) itemId: string) {
    return this.cart.remove(request.user.id, itemId);
  }
}
