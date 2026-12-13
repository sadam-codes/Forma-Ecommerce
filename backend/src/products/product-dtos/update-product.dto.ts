import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto.js';
import { IsInt, Max, Min, ValidateIf } from 'class-validator';

export class UpdateProductDto extends PartialType(CreateProductDto, { skipNullProperties: false }) {
  @ValidateIf((dto: UpdateProductDto) => dto.stock !== undefined || dto.expectedStock !== undefined)
  @IsInt()
  @Min(0)
  @Max(2147483647)
  expectedStock?: number;
}
