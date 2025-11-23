import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, TreeRepository, IsNull } from 'typeorm';
import { Category } from '../entities/category.entity';

export interface CreateCategoryDto {
  slug: string;
  name: string;
  description?: string;
  image?: string;
  position?: number;
  isVisible?: boolean;
  parentId?: string;
  seo?: {
    title: string;
    description: string;
    keywords: string[];
  };
}

export interface UpdateCategoryDto extends Partial<CreateCategoryDto> {}

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: TreeRepository<Category>,
  ) {}

  /**
   * Create a new category
   */
  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    // Check if slug already exists
    const existingSlug = await this.categoryRepository.findOne({
      where: { slug: createCategoryDto.slug },
    });

    if (existingSlug) {
      throw new BadRequestException('Slug already exists');
    }

    // If parent specified, verify it exists
    let parent: Category | null = null;
    if (createCategoryDto.parentId) {
      parent = await this.categoryRepository.findOne({
        where: { id: createCategoryDto.parentId },
      });

      if (!parent) {
        throw new NotFoundException('Parent category not found');
      }
    }

    const category = this.categoryRepository.create({
      ...createCategoryDto,
    });

    if (parent) {
      category.parent = parent;
    }

    return await this.categoryRepository.save(category);
  }

  /**
   * Get all categories (flat list)
   */
  async findAll(): Promise<Category[]> {
    return await this.categoryRepository.find({
      relations: ['parent', 'products'],
      order: { position: 'ASC', name: 'ASC' },
    });
  }

  /**
   * Get category tree structure
   */
  async getTree(): Promise<Category[]> {
    return await this.categoryRepository.findTrees();
  }

  /**
   * Get root categories (no parent)
   */
  async getRootCategories(): Promise<Category[]> {
    return await this.categoryRepository.find({
      where: { parent: IsNull() },
      order: { position: 'ASC', name: 'ASC' },
    });
  }

  /**
   * Find category by ID
   */
  async findById(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['parent', 'children', 'products'],
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  /**
   * Find category by slug
   */
  async findBySlug(slug: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { slug },
      relations: ['parent', 'children', 'products'],
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  /**
   * Get children of a category
   */
  async getChildren(categoryId: string): Promise<Category[]> {
    const category = await this.findById(categoryId);
    return await this.categoryRepository.findDescendants(category);
  }

  /**
   * Get ancestors of a category (breadcrumb)
   */
  async getAncestors(categoryId: string): Promise<Category[]> {
    const category = await this.findById(categoryId);
    return await this.categoryRepository.findAncestors(category);
  }

  /**
   * Update category
   */
  async update(
    id: string,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.findById(id);

    // Check slug uniqueness if changing
    if (updateCategoryDto.slug && updateCategoryDto.slug !== category.slug) {
      const existingSlug = await this.categoryRepository.findOne({
        where: { slug: updateCategoryDto.slug },
      });

      if (existingSlug) {
        throw new BadRequestException('Slug already exists');
      }
    }

    // Update parent if specified
    if (updateCategoryDto.parentId !== undefined) {
      if (updateCategoryDto.parentId === null) {
        // Remove parent to make it a root category
        (category as any).parent = null;
      } else if (updateCategoryDto.parentId === id) {
        throw new BadRequestException('Category cannot be its own parent');
      } else {
        const parent = await this.categoryRepository.findOne({
          where: { id: updateCategoryDto.parentId },
        });

        if (!parent) {
          throw new NotFoundException('Parent category not found');
        }

        // Check if would create circular reference
        const ancestors = await this.categoryRepository.findAncestors(parent);
        if (ancestors.some((ancestor) => ancestor.id === id)) {
          throw new BadRequestException(
            'Cannot set parent: would create circular reference',
          );
        }

        category.parent = parent;
      }
    }

    Object.assign(category, updateCategoryDto);

    return await this.categoryRepository.save(category);
  }

  /**
   * Delete category (soft delete)
   */
  async remove(id: string): Promise<void> {
    const category = await this.findById(id);

    // Check if category has children
    const descendants = await this.categoryRepository.findDescendants(category);
    if (descendants.length > 1) {
      // More than just itself
      throw new BadRequestException(
        'Cannot delete category with subcategories. Delete children first.',
      );
    }

    // Check if category has products
    if (category.products && category.products.length > 0) {
      throw new BadRequestException(
        `Cannot delete category with ${category.products.length} products. Move or delete products first.`,
      );
    }

    await this.categoryRepository.softDelete(id);
  }

  /**
   * Get categories with product count
   */
  async getCategoriesWithProductCount(): Promise<
    Array<Category & { productCount: number }>
  > {
    const categories = await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoinAndSelect('category.parent', 'parent')
      .leftJoin('category.products', 'product')
      .select([
        'category',
        'parent.id',
        'parent.name',
        'parent.slug',
        'COUNT(product.id) as productCount',
      ])
      .groupBy('category.id')
      .addGroupBy('parent.id')
      .orderBy('category.position', 'ASC')
      .addOrderBy('category.name', 'ASC')
      .getRawAndEntities();

    return categories.entities.map((category, index) => ({
      ...category,
      productCount: parseInt(categories.raw[index]?.productCount || '0'),
    }));
  }

  /**
   * Reorder categories
   */
  async reorder(categoryIds: string[]): Promise<void> {
    const updates = categoryIds.map((id, index) =>
      this.categoryRepository.update(id, { position: index }),
    );

    await Promise.all(updates);
  }

  /**
   * Toggle visibility
   */
  async toggleVisibility(id: string): Promise<Category> {
    const category = await this.findById(id);
    category.isVisible = !category.isVisible;
    return await this.categoryRepository.save(category);
  }

  /**
   * Search categories
   */
  async search(query: string): Promise<Category[]> {
    return await this.categoryRepository
      .createQueryBuilder('category')
      .leftJoinAndSelect('category.parent', 'parent')
      .where('category.name LIKE :query', { query: `%${query}%` })
      .orWhere('category.description LIKE :query', { query: `%${query}%` })
      .orWhere('category.slug LIKE :query', { query: `%${query}%` })
      .orderBy('category.position', 'ASC')
      .getMany();
  }
}
