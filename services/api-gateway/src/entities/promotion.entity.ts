import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';

export enum PromotionType {
  PERCENTAGE_DISCOUNT = 'percentage_discount',
  FIXED_AMOUNT = 'fixed_amount',
  BUY_X_GET_Y = 'buy_x_get_y',
  FREE_SHIPPING = 'free_shipping',
  BUNDLE_DEAL = 'bundle_deal',
  FLASH_SALE = 'flash_sale',
  COUPON_CODE = 'coupon_code',
  CASHBACK = 'cashback',
}

export enum PromotionStatus {
  DRAFT = 'draft',
  SCHEDULED = 'scheduled',
  ACTIVE = 'active',
  PAUSED = 'paused',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
}

export enum DiscountTarget {
  ALL_PRODUCTS = 'all_products',
  SPECIFIC_PRODUCTS = 'specific_products',
  SPECIFIC_CATEGORIES = 'specific_categories',
  SPECIFIC_BRANDS = 'specific_brands',
  MINIMUM_PURCHASE = 'minimum_purchase',
}

@Entity('promotions')
export class Promotion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'promotion_type', type: 'text' })
  promotionType: PromotionType;

  @Column({ type: 'text', default: PromotionStatus.DRAFT })
  status: PromotionStatus;

  // Discount details
  @Column({ name: 'discount_value', type: 'real', default: 0 })
  discountValue: number; // Percentage or fixed amount

  @Column({ name: 'max_discount', type: 'real', nullable: true })
  maxDiscount: number; // Maximum discount for percentage type

  @Column({ name: 'min_purchase', type: 'real', default: 0 })
  minPurchase: number; // Minimum purchase amount

  // Coupon code (if applicable)
  @Column({ name: 'coupon_code', unique: true, nullable: true })
  couponCode: string;

  @Column({ name: 'code_prefix', nullable: true })
  codePrefix: string;

  @Column({ name: 'is_single_use', default: false })
  isSingleUse: boolean;

  // Target configuration
  @Column({ name: 'discount_target', type: 'text', default: DiscountTarget.ALL_PRODUCTS })
  discountTarget: DiscountTarget;

  @Column({ name: 'target_products', type: 'json', nullable: true })
  targetProducts: string[]; // Array of product IDs

  @Column({ name: 'target_categories', type: 'json', nullable: true })
  targetCategories: string[]; // Array of category IDs

  @Column({ name: 'target_brands', type: 'json', nullable: true })
  targetBrands: string[]; // Array of brand IDs

  // Buy X Get Y configuration
  @Column({ name: 'buy_quantity', nullable: true })
  buyQuantity: number;

  @Column({ name: 'get_quantity', nullable: true })
  getQuantity: number;

  @Column({ name: 'get_product_id', nullable: true })
  getProductId: string;

  // Bundle deal configuration
  @Column({ name: 'bundle_products', type: 'json', nullable: true })
  bundleProducts: Array<{ productId: string; quantity: number }>;

  @Column({ name: 'bundle_price', type: 'real', nullable: true })
  bundlePrice: number;

  // Usage limits
  @Column({ name: 'usage_limit', nullable: true })
  usageLimit: number; // Total times promotion can be used

  @Column({ name: 'usage_limit_per_user', nullable: true })
  usageLimitPerUser: number;

  @Column({ name: 'usage_count', default: 0 })
  usageCount: number;

  // Date restrictions
  @Column({ name: 'start_date', type: 'datetime' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'datetime' })
  endDate: Date;

  // Customer restrictions
  @Column({ name: 'customer_eligibility', type: 'text', default: 'all' })
  customerEligibility: 'all' | 'new_customers' | 'returning_customers' | 'specific_customers';

  @Column({ name: 'eligible_customers', type: 'json', nullable: true })
  eligibleCustomers: string[]; // Array of customer IDs

  @Column({ name: 'min_customer_orders', nullable: true })
  minCustomerOrders: number;

  // Stacking rules
  @Column({ name: 'can_stack', default: false })
  canStack: boolean;

  @Column({ name: 'stackable_with', type: 'json', nullable: true })
  stackableWith: string[]; // Array of promotion IDs

  // Display settings
  @Column({ name: 'display_banner', default: true })
  displayBanner: boolean;

  @Column({ name: 'banner_text', nullable: true })
  bannerText: string;

  @Column({ name: 'banner_color', default: '#FF5722' })
  bannerColor: string;

  @Column({ name: 'badge_text', nullable: true })
  badgeText: string; // e.g., "20% OFF", "Flash Sale"

  @Column({ name: 'show_countdown', default: false })
  showCountdown: boolean;

  // Priority (for conflicting promotions)
  @Column({ default: 0 })
  priority: number;

  // Analytics
  @Column({ name: 'total_revenue', type: 'real', default: 0 })
  totalRevenue: number;

  @Column({ name: 'total_discount_given', type: 'real', default: 0 })
  totalDiscountGiven: number;

  @Column({ name: 'total_orders', default: 0 })
  totalOrders: number;

  @Column({ name: 'conversion_rate', type: 'real', default: 0 })
  conversionRate: number;

  @Column({ name: 'views_count', default: 0 })
  viewsCount: number;

  // Notification settings
  @Column({ name: 'notify_customers', default: false })
  notifyCustomers: boolean;

  @Column({ name: 'notification_sent', default: false })
  notificationSent: boolean;

  // Terms & Conditions
  @Column({ name: 'terms_conditions', type: 'text', nullable: true })
  termsConditions: string;

  // Metadata
  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  @Column({ name: 'created_by', nullable: true })
  createdBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
