import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Brand } from '../entities/brand.entity';

@Injectable()
export class BrandsService {
  constructor(
    @InjectRepository(Brand)
    private brandsRepository: Repository<Brand>,
  ) {}

  async create(createBrandDto: any): Promise<Brand> {
    // Check for duplicate slug
    const existingBrand = await this.brandsRepository.findOne({
      where: { slug: createBrandDto.slug },
    });

    if (existingBrand) {
      throw new ConflictException('Brand with this slug already exists');
    }

    const brand = this.brandsRepository.create(createBrandDto);
    return this.brandsRepository.save(brand) as any as Promise<Brand>;
  }

  async findAll(): Promise<Brand[]> {
    return await this.brandsRepository.find({
      relations: ['products'],
      order: { position: 'ASC', name: 'ASC' },
    });
  }

  async findAllWithCounts(): Promise<any[]> {
    const brands = await this.brandsRepository
      .createQueryBuilder('brand')
      .leftJoin('brand.products', 'product')
      .select('brand.*')
      .addSelect('COUNT(product.id)', 'productCount')
      .groupBy('brand.id')
      .orderBy('brand.position', 'ASC')
      .addOrderBy('brand.name', 'ASC')
      .getRawMany();

    return brands.map((brand) => ({
      ...brand,
      productCount: parseInt(brand.productCount) || 0,
      seo: brand.seo ? JSON.parse(brand.seo) : null,
    }));
  }

  async findActive(): Promise<Brand[]> {
    return await this.brandsRepository.find({
      where: { isActive: true },
      order: { position: 'ASC', name: 'ASC' },
    });
  }

  async findPopular(limit: number = 10): Promise<any[]> {
    const brands = await this.brandsRepository
      .createQueryBuilder('brand')
      .leftJoin('brand.products', 'product')
      .select('brand.*')
      .addSelect('COUNT(product.id)', 'productCount')
      .where('brand.isActive = :isActive', { isActive: true })
      .groupBy('brand.id')
      .orderBy('productCount', 'DESC')
      .limit(limit)
      .getRawMany();

    return brands.map((brand) => ({
      ...brand,
      productCount: parseInt(brand.productCount) || 0,
      seo: brand.seo ? JSON.parse(brand.seo) : null,
    }));
  }

  async findById(id: string): Promise<Brand> {
    const brand = await this.brandsRepository.findOne({
      where: { id },
      relations: ['products'],
    });

    if (!brand) {
      throw new NotFoundException(`Brand with ID ${id} not found`);
    }

    return brand;
  }

  async findBySlug(slug: string): Promise<Brand> {
    const brand = await this.brandsRepository.findOne({
      where: { slug },
      relations: ['products'],
    });

    if (!brand) {
      throw new NotFoundException(`Brand with slug ${slug} not found`);
    }

    return brand;
  }

  async search(query: string): Promise<Brand[]> {
    return await this.brandsRepository.find({
      where: [
        { name: Like(`%${query}%`) },
        { description: Like(`%${query}%`) },
        { country: Like(`%${query}%`) },
      ],
      order: { name: 'ASC' },
    });
  }

  async update(id: string, updateBrandDto: any): Promise<Brand> {
    const brand = await this.findById(id);

    // Check for duplicate slug if slug is being updated
    if (updateBrandDto.slug && updateBrandDto.slug !== brand.slug) {
      const existingBrand = await this.brandsRepository.findOne({
        where: { slug: updateBrandDto.slug },
      });

      if (existingBrand) {
        throw new ConflictException('Brand with this slug already exists');
      }
    }

    Object.assign(brand, updateBrandDto);
    return await this.brandsRepository.save(brand);
  }

  async remove(id: string): Promise<void> {
    const brand = await this.findById(id);

    // Check if brand has products
    if (brand.products && brand.products.length > 0) {
      throw new ConflictException(
        `Cannot delete brand with ${brand.products.length} products. Please reassign or delete products first.`,
      );
    }

    await this.brandsRepository.remove(brand);
  }

  async toggleActive(id: string): Promise<Brand> {
    const brand = await this.findById(id);
    brand.isActive = !brand.isActive;
    return await this.brandsRepository.save(brand);
  }

  async reorder(brandIds: string[]): Promise<void> {
    for (let i = 0; i < brandIds.length; i++) {
      await this.brandsRepository.update(brandIds[i], { position: i });
    }
  }

  async getByCountry(country: string): Promise<Brand[]> {
    return await this.brandsRepository.find({
      where: { country, isActive: true },
      order: { name: 'ASC' },
    });
  }
}
