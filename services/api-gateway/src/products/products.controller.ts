import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get()
  async findAll(
    @Query('page') page?: string | number,
    @Query('limit') limit?: string | number,
    @Query('categoryId') categoryId?: string,
    @Query('status') status?: string,
    @Query('isFeatured') isFeatured?: boolean | string,
    @Query('minPrice') minPrice?: number | string,
    @Query('maxPrice') maxPrice?: number | string,
    @Query('search') search?: string,
    @Query('tags') tags?: string,
  ) {
    const filters: any = {
      categoryId,
      status,
      isFeatured: isFeatured === 'true' || isFeatured === true,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      search,
      tags: tags ? tags.split(',') : undefined,
    };

    const pageNum = page ? Number(page) : 1;
    const limitNum = limit ? Number(limit) : 50;

    return this.productsService.findAll(pageNum, limitNum, filters);
  }

  @Public()
  @Get('featured')
  async getFeatured(@Query('limit') limit?: number) {
    return this.productsService.getFeaturedProducts(limit);
  }

  @Public()
  @Get('search')
  async search(@Query('q') query: string, @Query('limit') limit?: number) {
    return this.productsService.search(query, limit);
  }

  @Public()
  @Get('category/:categoryId')
  async getByCategory(
    @Param('categoryId') categoryId: string,
    @Query('limit') limit: number = 50,
  ) {
    return this.productsService.getByCategory(categoryId, limit);
  }

  @Public()
  @Get('sku/:sku')
  async findBySku(@Param('sku') sku: string) {
    return this.productsService.findBySku(sku);
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.productsService.findById(id);
  }

  @Post()
  @Roles('admin', 'seller')
  @ApiOperation({ summary: 'Create a new product' })
  @ApiBearerAuth()
  async create(@Body() createDto: any) {
    return this.productsService.create(createDto);
  }

  @Put(':id')
  @Roles('admin', 'seller')
  @ApiOperation({ summary: 'Update a product' })
  @ApiBearerAuth()
  async update(@Param('id') id: string, @Body() updateDto: any) {
    return this.productsService.update(id, updateDto);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.productsService.remove(id);
  }

  // Variant management
  @Post(':id/variants')
  @Roles('admin', 'seller')
  @ApiOperation({ summary: 'Create a product variant' })
  @ApiBearerAuth()
  async createVariant(@Param('id') id: string, @Body() variantDto: any) {
    return this.productsService.createVariant(id, variantDto);
  }

  @Put(':id/variants/:variantId')
  @Roles('admin', 'seller')
  @ApiOperation({ summary: 'Update a product variant' })
  @ApiBearerAuth()
  async updateVariant(
    @Param('id') id: string,
    @Param('variantId') variantId: string,
    @Body() variantDto: any,
  ) {
    return this.productsService.updateVariant(id, variantId, variantDto);
  }

  @Delete(':id/variants/:variantId')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeVariant(
    @Param('id') id: string,
    @Param('variantId') variantId: string,
  ) {
    await this.productsService.deleteVariant(id, variantId);
  }

  // Bulk operations
  @Put('bulk/status')
  @Roles('admin')
  async bulkUpdateStatus(
    @Body('productIds') productIds: string[],
    @Body('status') status: string,
  ) {
    return this.productsService.bulkUpdateStatus(productIds, status as any);
  }
}
