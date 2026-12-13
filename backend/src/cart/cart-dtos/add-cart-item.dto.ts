import { IsUUID } from 'class-validator';
import { UpdateCartItemDto } from './update-cart-item.dto.js';

export class AddCartItemDto extends UpdateCartItemDto {
  @IsUUID()
  productId: string;
}
