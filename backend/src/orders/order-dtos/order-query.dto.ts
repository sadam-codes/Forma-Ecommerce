import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export class OrderQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(1000000)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 48;

  @IsOptional()
  @IsIn(['newest', 'oldest', 'total-low', 'total-high'])
  sort: 'newest' | 'oldest' | 'total-low' | 'total-high' = 'newest';
}
