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
} from '@nestjs/common';
import { BrandsService } from './brands.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller({ path: 'brands', version: '1' })
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Get()
  async findAll() {
    return await this.brandsService.findAll();
  }

  @Get('with-counts')
  async findAllWithCounts() {
    return await this.brandsService.findAllWithCounts();
  }

  @Get('active')
  async findActive() {
    return await this.brandsService.findActive();
  }

  @Get('popular')
  async findPopular(@Query('limit') limit?: number) {
    return await this.brandsService.findPopular(limit ? parseInt(limit.toString()) : 10);
  }

  @Get('search')
  async search(@Query('q') query: string) {
    return await this.brandsService.search(query);
  }

  @Get('country/:country')
  async getByCountry(@Param('country') country: string) {
    return await this.brandsService.getByCountry(country);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return await this.brandsService.findById(id);
  }

  @Get('slug/:slug')
  async findBySlug(@Param('slug') slug: string) {
    return await this.brandsService.findBySlug(slug);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async create(@Body() createBrandDto: any) {
    return await this.brandsService.create(createBrandDto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async update(@Param('id') id: string, @Body() updateBrandDto: any) {
    return await this.brandsService.update(id, updateBrandDto);
  }

  @Put(':id/toggle-active')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async toggleActive(@Param('id') id: string) {
    return await this.brandsService.toggleActive(id);
  }

  @Post('reorder')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async reorder(@Body() body: { brandIds: string[] }) {
    await this.brandsService.reorder(body.brandIds);
    return { message: 'Brands reordered successfully' };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  async remove(@Param('id') id: string) {
    await this.brandsService.remove(id);
    return { message: 'Brand deleted successfully' };
  }
}
