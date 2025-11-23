import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { Category } from './category.entity';
import { ProductVariant } from './product-variant.entity';
import { Brand } from './brand.entity';

export enum ProductStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  ARCHIVED = 'archived',
}

@Entity('products')
@Index(['sku'], { unique: true })
@Index(['slug'], { unique: true })
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  sku: string;

  @Column({ unique: true })
  slug: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  specifications: string;

  @Column({ name: 'category_id' })
  categoryId: string;

  @ManyToOne(() => Category, (category) => category.products)
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column({ name: 'brand_id', nullable: true })
  brandId: string;

  @ManyToOne(() => Brand, (brand) => brand.products, { nullable: true })
  @JoinColumn({ name: 'brand_id' })
  brand: Brand;

  @Column({ type: 'simple-json', default: '[]' })
  images: string[];

  @Column({ name: 'base_price', type: 'real' /* was decimal */ })
  basePrice: number;

  @Column({ type: 'real' /* was decimal */, nullable: true })
  cost: number;

  @Column({ name: 'currency_code', default: 'USD' })
  currencyCode: string;

  @Column({ type: 'int', default: 0 })
  weight: number;

  @Column({ name: 'weight_unit', default: 'kg' })
  weightUnit: string;

  @Column({ type: 'simple-json', nullable: true })
  dimensions: {
    length: number;
    width: number;
    height: number;
    unit: string;
  };

  @Column({ type: 'simple-json', nullable: true })
  tags: string[];

  @Column({ type: 'varchar', default: 'draft' })
  status: ProductStatus;

  @Column({ name: 'is_featured', default: false })
  isFeatured: boolean;

  @Column({ name: 'is_taxable', default: true })
  isTaxable: boolean;

  @Column({ name: 'requires_shipping', default: true })
  requiresShipping: boolean;

  @Column({ type: 'simple-json', nullable: true })
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };

  @Column({ name: 'origin_country', nullable: true })
  originCountry: string;

  @Column({ name: 'hs_code', nullable: true })
  hsCode: string;

  @OneToMany(() => ProductVariant, (variant) => variant.product)
  variants: ProductVariant[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
