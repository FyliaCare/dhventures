import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In, Between } from 'typeorm';
import { Product, ProductStatus } from '../entities/product.entity';
import { ProductVariant } from '../entities/product-variant.entity';
import { Category } from '../entities/category.entity';

export interface CreateProductDto {
  sku: string;
  slug: string;
  name: string;
  description?: string;
  specifications?: string;
  categoryId: string;
  images?: string[];
  basePrice: number;
  cost?: number;
  currencyCode?: string;
  weight?: number;
  weightUnit?: string;
  dimensions?: {
    length: number;
    width: number;
    height: number;
    unit: string;
  };
  tags?: string[];
  status?: ProductStatus;
  isFeatured?: boolean;
  isTaxable?: boolean;
  requiresShipping?: boolean;
  seo?: {
    title: string;
    description: string;
    keywords: string[];
  };
  originCountry?: string;
  hsCode?: string;
}

export interface UpdateProductDto extends Partial<CreateProductDto> {}

export interface ProductFilters {
  categoryId?: string;
  status?: ProductStatus;
  isFeatured?: boolean;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  tags?: string[];
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(ProductVariant)
    private readonly variantRepository: Repository<ProductVariant>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  /**
   * Create a new product
   */
  async create(createProductDto: CreateProductDto): Promise<Product> {
    // Check if SKU already exists
    const existingProduct = await this.productRepository.findOne({
      where: { sku: createProductDto.sku },
    });

    if (existingProduct) {
      throw new BadRequestException('SKU already exists');
    }

    // Check if slug already exists
    const existingSlug = await this.productRepository.findOne({
      where: { slug: createProductDto.slug },
    });

    if (existingSlug) {
      throw new BadRequestException('Slug already exists');
    }

    // Verify category exists
    const category = await this.categoryRepository.findOne({
      where: { id: createProductDto.categoryId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const product = this.productRepository.create({
      ...createProductDto,
      status: createProductDto.status || ProductStatus.DRAFT,
    });

    return await this.productRepository.save(product);
  }

  /**
   * Find product by ID with relations
   */
  async findById(id: string, includeVariants: boolean = true): Promise<Product> {
    const relations = ['category'];
    if (includeVariants) {
      relations.push('variants');
    }

    const product = await this.productRepository.findOne({
      where: { id },
      relations,
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  /**
   * Find product by SKU
   */
  async findBySku(sku: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { sku },
      relations: ['category', 'variants'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  /**
   * Find product by slug (for public URLs)
   */
  async findBySlug(slug: string): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { slug },
      relations: ['category', 'variants'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  /**
   * List products with filters and pagination
   */
  async findAll(
    page: number = 1,
    limit: number = 50,
    filters?: ProductFilters,
  ): Promise<{ data: Product[]; total: number; page: number; limit: number }> {
    const query = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.variants', 'variants');

    // Apply filters
    if (filters?.categoryId) {
      query.andWhere('product.categoryId = :categoryId', {
        categoryId: filters.categoryId,
      });
    }

    if (filters?.status) {
      query.andWhere('product.status = :status', { status: filters.status });
    }

    if (filters?.isFeatured !== undefined) {
      query.andWhere('product.isFeatured = :isFeatured', {
        isFeatured: filters.isFeatured,
      });
    }

    if (filters?.minPrice !== undefined) {
      query.andWhere('product.basePrice >= :minPrice', {
        minPrice: filters.minPrice,
      });
    }

    if (filters?.maxPrice !== undefined) {
      query.andWhere('product.basePrice <= :maxPrice', {
        maxPrice: filters.maxPrice,
      });
    }

    if (filters?.search) {
      query.andWhere(
        '(product.name LIKE :search OR product.description LIKE :search OR product.sku LIKE :search)',
        { search: `%${filters.search}%` },
      );
    }

    if (filters?.tags && filters.tags.length > 0) {
      query.andWhere('product.tags && :tags', { tags: filters.tags });
    }

    const [data, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('product.createdAt', 'DESC')
      .getManyAndCount();

    return { data, total, page, limit };
  }

  /**
   * Get featured products
   */
  async getFeaturedProducts(limit: number = 10): Promise<Product[]> {
    return await this.productRepository.find({
      where: { isFeatured: true, status: ProductStatus.ACTIVE },
      relations: ['category'],
      take: limit,
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get products by category
   */
  async getByCategory(categoryId: string, limit: number = 50): Promise<Product[]> {
    return await this.productRepository.find({
      where: { categoryId, status: ProductStatus.ACTIVE },
      relations: ['category', 'variants'],
      take: limit,
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Update product
   */
  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    const product = await this.findById(id, false);

    // Check slug uniqueness if changing
    if (updateProductDto.slug && updateProductDto.slug !== product.slug) {
      const existingSlug = await this.productRepository.findOne({
        where: { slug: updateProductDto.slug },
      });

      if (existingSlug) {
        throw new BadRequestException('Slug already exists');
      }
    }

    // Check SKU uniqueness if changing
    if (updateProductDto.sku && updateProductDto.sku !== product.sku) {
      const existingSku = await this.productRepository.findOne({
        where: { sku: updateProductDto.sku },
      });

      if (existingSku) {
        throw new BadRequestException('SKU already exists');
      }
    }

    Object.assign(product, updateProductDto);

    return await this.productRepository.save(product);
  }

  /**
   * Delete product (soft delete)
   */
  async remove(id: string): Promise<void> {
    const product = await this.findById(id, false);
    await this.productRepository.softDelete(id);
  }

  /**
   * Create product variant
   */
  async createVariant(
    productId: string,
    variantData: Partial<ProductVariant>,
  ): Promise<ProductVariant> {
    // Verify product exists
    await this.findById(productId, false);

    // Check if SKU already exists for this product
    const existingVariant = await this.variantRepository.findOne({
      where: { productId, sku: variantData.sku },
    });

    if (existingVariant) {
      throw new BadRequestException('Variant SKU already exists for this product');
    }

    const variant = this.variantRepository.create({
      ...variantData,
      productId,
    });

    return await this.variantRepository.save(variant);
  }

  /**
   * Update product variant
   */
  async updateVariant(
    productId: string,
    variantId: string,
    variantData: Partial<ProductVariant>,
  ): Promise<ProductVariant> {
    const variant = await this.variantRepository.findOne({
      where: { id: variantId, productId },
    });

    if (!variant) {
      throw new NotFoundException('Variant not found');
    }

    Object.assign(variant, variantData);

    return await this.variantRepository.save(variant);
  }

  /**
   * Delete variant (soft delete)
   */
  async deleteVariant(productId: string, variantId: string): Promise<void> {
    const variant = await this.variantRepository.findOne({
      where: { id: variantId, productId },
    });

    if (!variant) {
      throw new NotFoundException('Variant not found');
    }

    await this.variantRepository.softDelete(variantId);
  }

  /**
   * Get product variants
   */
  async getVariants(productId: string): Promise<ProductVariant[]> {
    return await this.variantRepository.find({
      where: { productId },
      order: { position: 'ASC' },
    });
  }

  /**
   * Bulk update product status
   */
  async bulkUpdateStatus(
    productIds: string[],
    status: ProductStatus,
  ): Promise<void> {
    await this.productRepository.update({ id: In(productIds) }, { status });
  }

  /**
   * Search products (simple text search)
   * Note: For production, integrate with Elasticsearch
   */
  async search(query: string, limit: number = 20): Promise<Product[]> {
    return await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.category', 'category')
      .where(
        'product.name LIKE :query OR product.description LIKE :query OR product.sku LIKE :query',
        { query: `%${query}%` },
      )
      .andWhere('product.status = :status', { status: ProductStatus.ACTIVE })
      .take(limit)
      .getMany();
  }
}
