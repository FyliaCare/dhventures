import { IsString, IsNotEmpty, IsEnum, IsNumber, IsOptional, IsBoolean, IsArray, IsDateString, Min, Max } from 'class-validator';
import { PromotionType, PromotionStatus, DiscountTarget } from '../../entities/promotion.entity';

export class CreatePromotionDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(PromotionType)
  @IsNotEmpty()
  promotionType: PromotionType;

  @IsNumber()
  @Min(0)
  discountValue: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  maxDiscount?: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  minPurchase?: number;

  @IsString()
  @IsOptional()
  couponCode?: string;

  @IsString()
  @IsOptional()
  codePrefix?: string;

  @IsBoolean()
  @IsOptional()
  isSingleUse?: boolean;

  @IsEnum(DiscountTarget)
  @IsOptional()
  discountTarget?: DiscountTarget;

  @IsArray()
  @IsOptional()
  targetProducts?: string[];

  @IsArray()
  @IsOptional()
  targetCategories?: string[];

  @IsArray()
  @IsOptional()
  targetBrands?: string[];

  @IsNumber()
  @IsOptional()
  buyQuantity?: number;

  @IsNumber()
  @IsOptional()
  getQuantity?: number;

  @IsString()
  @IsOptional()
  getProductId?: string;

  @IsArray()
  @IsOptional()
  bundleProducts?: Array<{ productId: string; quantity: number }>;

  @IsNumber()
  @IsOptional()
  bundlePrice?: number;

  @IsNumber()
  @IsOptional()
  usageLimit?: number;

  @IsNumber()
  @IsOptional()
  usageLimitPerUser?: number;

  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @IsDateString()
  @IsNotEmpty()
  endDate: string;

  @IsString()
  @IsOptional()
  customerEligibility?: 'all' | 'new_customers' | 'returning_customers' | 'specific_customers';

  @IsArray()
  @IsOptional()
  eligibleCustomers?: string[];

  @IsNumber()
  @IsOptional()
  minCustomerOrders?: number;

  @IsBoolean()
  @IsOptional()
  canStack?: boolean;

  @IsArray()
  @IsOptional()
  stackableWith?: string[];

  @IsBoolean()
  @IsOptional()
  displayBanner?: boolean;

  @IsString()
  @IsOptional()
  bannerText?: string;

  @IsString()
  @IsOptional()
  bannerColor?: string;

  @IsString()
  @IsOptional()
  badgeText?: string;

  @IsBoolean()
  @IsOptional()
  showCountdown?: boolean;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Max(100)
  priority?: number;

  @IsBoolean()
  @IsOptional()
  notifyCustomers?: boolean;

  @IsString()
  @IsOptional()
  termsConditions?: string;
}
