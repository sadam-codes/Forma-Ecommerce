import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Put, Query, Req, SetMetadata, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ProductQueryDto } from './product-dtos/product-query.dto.js';
import { ConfigService } from '@nestjs/config';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { ProductImagesService } from './product-images.service.js';
import { JwtGuard } from '../users/guards/jwt.guard.js';
import { UserRole } from '../users/enums/user-role.enum.js';
import { CreateProductDto } from './product-dtos/create-product.dto.js';
import { UpdateProductDto } from './product-dtos/update-product.dto.js';
import { ProductsService } from './products.service.js';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly images: ProductImagesService,
    private readonly config: ConfigService,
  ) {}

  @Post('images')
  @UseGuards(JwtGuard)
  @SetMetadata('roles', [UserRole.ADMIN])
  @UseInterceptors(FileInterceptor('image', { limits: { fileSize: 4 * 1024 * 1024, files: 1, fields: 0 } }))
  async uploadImage(@UploadedFile() file: Express.Multer.File | undefined, @Req() request: Request) {
    const filename = await this.images.upload(file);
    const baseUrl = this.config.get<string>('PUBLIC_API_URL') || (this.config.get('VERCEL_URL') ? `https://${this.config.get<string>('VERCEL_URL')}` : `${request.protocol}://${request.get('host')}`);
    return { imageUrl: `${baseUrl.replace(/\/$/, '')}/api/v1/products/images/${filename}` };
  }

  @Get('images/:filename')
  image(@Param('filename') filename: string) {
    return this.images.find(filename);
  }

  @Delete('images/:filename')
  @UseGuards(JwtGuard)
  @SetMetadata('roles', [UserRole.ADMIN])
  async discardImage(@Param('filename') filename: string) {
    await this.images.discard(filename);
    return { message: 'Unused image removed.' };
  }

  @Post()
  @UseGuards(JwtGuard)
  @SetMetadata('roles', [UserRole.ADMIN])
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @Get()
  findAll(@Query() query: ProductQueryDto) {
    return this.productsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.productsService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtGuard)
  @SetMetadata('roles', [UserRole.ADMIN])
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  @SetMetadata('roles', [UserRole.ADMIN])
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.productsService.remove(id);
  }
}
