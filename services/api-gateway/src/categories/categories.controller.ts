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
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import {
  CategoriesService,
  CreateCategoryDto,
  UpdateCategoryDto,
} from './categories.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../entities/user.entity';

@ApiTags('categories')
@Controller({ path: 'categories', version: '1' })
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all categories' })
  async findAll() {
    return this.categoriesService.findAll();
  }

  @Get('tree')
  @ApiOperation({ summary: 'Get category tree structure' })
  async getTree() {
    return this.categoriesService.getTree();
  }

  @Get('root')
  @ApiOperation({ summary: 'Get root categories' })
  async getRootCategories() {
    return this.categoriesService.getRootCategories();
  }

  @Get('with-counts')
  @ApiOperation({ summary: 'Get categories with product counts' })
  async getCategoriesWithCounts() {
    return this.categoriesService.getCategoriesWithProductCount();
  }

  @Get('search')
  @ApiOperation({ summary: 'Search categories' })
  async search(@Query('q') query: string) {
    return this.categoriesService.search(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get category by ID' })
  async findById(@Param('id') id: string) {
    return this.categoriesService.findById(id);
  }

  @Get(':id/children')
  @ApiOperation({ summary: 'Get category children' })
  async getChildren(@Param('id') id: string) {
    return this.categoriesService.getChildren(id);
  }

  @Get(':id/ancestors')
  @ApiOperation({ summary: 'Get category ancestors (breadcrumb)' })
  async getAncestors(@Param('id') id: string) {
    return this.categoriesService.getAncestors(id);
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get category by slug' })
  async findBySlug(@Param('slug') slug: string) {
    return this.categoriesService.findBySlug(slug);
  }

  @Post()
  @ApiOperation({ summary: 'Create new category' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  async create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoriesService.create(createCategoryDto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update category' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  async update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoriesService.update(id, updateCategoryDto);
  }

  @Put(':id/toggle-visibility')
  @ApiOperation({ summary: 'Toggle category visibility' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  async toggleVisibility(@Param('id') id: string) {
    return this.categoriesService.toggleVisibility(id);
  }

  @Post('reorder')
  @ApiOperation({ summary: 'Reorder categories' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  async reorder(@Body() body: { categoryIds: string[] }) {
    return this.categoriesService.reorder(body.categoryIds);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete category' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  async remove(@Param('id') id: string) {
    await this.categoriesService.remove(id);
    return { message: 'Category deleted successfully' };
  }
}
