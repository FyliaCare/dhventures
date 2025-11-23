import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThanOrEqual, Between } from 'typeorm';
import { Promotion, PromotionType, PromotionStatus, DiscountTarget } from '../entities/promotion.entity';
import { PromotionUsage } from '../entities/promotion-usage.entity';
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { UpdatePromotionStatusDto } from './dto/update-promotion-status.dto';
import { ApplyCouponDto } from './dto/apply-coupon.dto';

export interface DiscountResult {
  isValid: boolean;
  discountAmount: number;
  finalAmount: number;
  promotion?: Promotion;
  message?: string;
}

@Injectable()
export class PromotionsService {
  constructor(
    @InjectRepository(Promotion)
    private promotionsRepository: Repository<Promotion>,
    @InjectRepository(PromotionUsage)
    private usageRepository: Repository<PromotionUsage>,
  ) {}

  /**
   * Create a new promotion
   */
  async create(createPromotionDto: CreatePromotionDto, createdBy: string): Promise<Promotion> {
    // Validate dates
    const startDate = new Date(createPromotionDto.startDate);
    const endDate = new Date(createPromotionDto.endDate);

    if (endDate <= startDate) {
      throw new BadRequestException('End date must be after start date');
    }

    // Check for coupon code uniqueness
    if (createPromotionDto.couponCode) {
      const existing = await this.promotionsRepository.findOne({
        where: { couponCode: createPromotionDto.couponCode }
      });
      if (existing) {
        throw new ConflictException('Coupon code already exists');
      }
    }

    // Auto-generate coupon code if needed
    if (createPromotionDto.promotionType === PromotionType.COUPON_CODE && !createPromotionDto.couponCode) {
      createPromotionDto.couponCode = this.generateCouponCode(createPromotionDto.codePrefix);
    }

    // Determine initial status
    const now = new Date();
    let status = PromotionStatus.DRAFT;
    if (startDate <= now && endDate >= now) {
      status = PromotionStatus.ACTIVE;
    } else if (startDate > now) {
      status = PromotionStatus.SCHEDULED;
    }

    const promotion = this.promotionsRepository.create({
      ...createPromotionDto,
      status,
      createdBy,
      startDate,
      endDate,
    });

    return this.promotionsRepository.save(promotion);
  }

  /**
   * Find all promotions with filters
   */
  async findAll(filters?: {
    status?: PromotionStatus;
    type?: PromotionType;
    active?: boolean;
    upcoming?: boolean;
  }): Promise<{ promotions: Promotion[]; total: number }> {
    const queryBuilder = this.promotionsRepository.createQueryBuilder('promotion');

    if (filters?.status) {
      queryBuilder.andWhere('promotion.status = :status', { status: filters.status });
    }

    if (filters?.type) {
      queryBuilder.andWhere('promotion.promotionType = :type', { type: filters.type });
    }

    if (filters?.active) {
      const now = new Date();
      queryBuilder.andWhere('promotion.status = :status', { status: PromotionStatus.ACTIVE });
      queryBuilder.andWhere('promotion.startDate <= :now', { now });
      queryBuilder.andWhere('promotion.endDate >= :now', { now });
    }

    if (filters?.upcoming) {
      const now = new Date();
      queryBuilder.andWhere('promotion.startDate > :now', { now });
    }

    queryBuilder.orderBy('promotion.priority', 'DESC');
    queryBuilder.addOrderBy('promotion.createdAt', 'DESC');

    const [promotions, total] = await queryBuilder.getManyAndCount();

    return { promotions, total };
  }

  /**
   * Find one promotion
   */
  async findOne(id: string): Promise<Promotion> {
    const promotion = await this.promotionsRepository.findOne({ where: { id } });
    
    if (!promotion) {
      throw new NotFoundException(`Promotion with ID ${id} not found`);
    }

    return promotion;
  }

  /**
   * Update promotion
   */
  async update(id: string, updatePromotionDto: Partial<CreatePromotionDto>): Promise<Promotion> {
    const promotion = await this.findOne(id);

    // Check coupon code uniqueness if being updated
    if (updatePromotionDto.couponCode && updatePromotionDto.couponCode !== promotion.couponCode) {
      const existing = await this.promotionsRepository.findOne({
        where: { couponCode: updatePromotionDto.couponCode }
      });
      if (existing) {
        throw new ConflictException('Coupon code already exists');
      }
    }

    Object.assign(promotion, updatePromotionDto);

    return this.promotionsRepository.save(promotion);
  }

  /**
   * Update promotion status
   */
  async updateStatus(id: string, updateStatusDto: UpdatePromotionStatusDto): Promise<Promotion> {
    const promotion = await this.findOne(id);
    promotion.status = updateStatusDto.status;
    return this.promotionsRepository.save(promotion);
  }

  /**
   * Delete promotion
   */
  async remove(id: string): Promise<void> {
    const promotion = await this.findOne(id);
    await this.promotionsRepository.remove(promotion);
  }

  /**
   * Apply coupon code
   */
  async applyCoupon(applyCouponDto: ApplyCouponDto): Promise<DiscountResult> {
    const promotion = await this.promotionsRepository.findOne({
      where: { couponCode: applyCouponDto.couponCode }
    });

    if (!promotion) {
      return {
        isValid: false,
        discountAmount: 0,
        finalAmount: applyCouponDto.cartTotal,
        message: 'Invalid coupon code',
      };
    }

    // Validate promotion
    const validation = await this.validatePromotion(promotion, applyCouponDto.userId, applyCouponDto.cartTotal);
    
    if (!validation.isValid) {
      return {
        isValid: false,
        discountAmount: 0,
        finalAmount: applyCouponDto.cartTotal,
        message: validation.message,
      };
    }

    // Calculate discount
    const discountAmount = this.calculateDiscount(promotion, applyCouponDto.cartTotal);
    const finalAmount = Math.max(0, applyCouponDto.cartTotal - discountAmount);

    return {
      isValid: true,
      discountAmount,
      finalAmount,
      promotion,
      message: 'Coupon applied successfully',
    };
  }

  /**
   * Validate if promotion can be used
   */
  async validatePromotion(promotion: Promotion, userId: string, cartTotal: number): Promise<{ isValid: boolean; message?: string }> {
    // Check if promotion is active
    if (promotion.status !== PromotionStatus.ACTIVE) {
      return { isValid: false, message: 'Promotion is not active' };
    }

    // Check date range
    const now = new Date();
    if (now < promotion.startDate) {
      return { isValid: false, message: 'Promotion has not started yet' };
    }
    if (now > promotion.endDate) {
      return { isValid: false, message: 'Promotion has expired' };
    }

    // Check minimum purchase
    if (promotion.minPurchase > 0 && cartTotal < promotion.minPurchase) {
      return { isValid: false, message: `Minimum purchase of ${promotion.minPurchase} required` };
    }

    // Check usage limit
    if (promotion.usageLimit && promotion.usageCount >= promotion.usageLimit) {
      return { isValid: false, message: 'Promotion usage limit reached' };
    }

    // Check per-user usage limit
    if (promotion.usageLimitPerUser) {
      const userUsageCount = await this.usageRepository.count({
        where: { promotionId: promotion.id, userId }
      });
      if (userUsageCount >= promotion.usageLimitPerUser) {
        return { isValid: false, message: 'You have reached the usage limit for this promotion' };
      }
    }

    // Check single use
    if (promotion.isSingleUse) {
      const existingUsage = await this.usageRepository.findOne({
        where: { promotionId: promotion.id, userId }
      });
      if (existingUsage) {
        return { isValid: false, message: 'This coupon can only be used once' };
      }
    }

    return { isValid: true };
  }

  /**
   * Calculate discount amount
   */
  calculateDiscount(promotion: Promotion, cartTotal: number): number {
    let discount = 0;

    switch (promotion.promotionType) {
      case PromotionType.PERCENTAGE_DISCOUNT:
        discount = (cartTotal * promotion.discountValue) / 100;
        if (promotion.maxDiscount && discount > promotion.maxDiscount) {
          discount = promotion.maxDiscount;
        }
        break;

      case PromotionType.FIXED_AMOUNT:
        discount = Math.min(promotion.discountValue, cartTotal);
        break;

      case PromotionType.FREE_SHIPPING:
        // Shipping cost should be passed separately
        discount = 0; // Handle in order service
        break;

      default:
        discount = 0;
    }

    return Math.round(discount * 100) / 100;
  }

  /**
   * Record promotion usage
   */
  async recordUsage(
    promotionId: string,
    userId: string,
    orderId: string,
    originalAmount: number,
    discountAmount: number,
    couponCode?: string
  ): Promise<PromotionUsage> {
    const promotion = await this.findOne(promotionId);

    // Create usage record
    const usage = this.usageRepository.create({
      promotionId,
      userId,
      orderId,
      originalAmount,
      discountAmount,
      finalAmount: originalAmount - discountAmount,
      couponCode,
    });

    await this.usageRepository.save(usage);

    // Update promotion analytics
    promotion.usageCount += 1;
    promotion.totalRevenue += originalAmount - discountAmount;
    promotion.totalDiscountGiven += discountAmount;
    promotion.totalOrders += 1;

    await this.promotionsRepository.save(promotion);

    return usage;
  }

  /**
   * Get active promotions for a product
   */
  async getActivePromotionsForProduct(productId: string): Promise<Promotion[]> {
    const now = new Date();

    const promotions = await this.promotionsRepository
      .createQueryBuilder('promotion')
      .where('promotion.status = :status', { status: PromotionStatus.ACTIVE })
      .andWhere('promotion.startDate <= :now', { now })
      .andWhere('promotion.endDate >= :now', { now })
      .andWhere(
        '(promotion.discountTarget = :allProducts OR ' +
        '(promotion.discountTarget = :specificProducts AND promotion.targetProducts LIKE :productId))',
        {
          allProducts: DiscountTarget.ALL_PRODUCTS,
          specificProducts: DiscountTarget.SPECIFIC_PRODUCTS,
          productId: `%${productId}%`,
        }
      )
      .orderBy('promotion.priority', 'DESC')
      .getMany();

    return promotions;
  }

  /**
   * Get promotion statistics
   */
  async getStatistics(): Promise<{
    totalPromotions: number;
    activePromotions: number;
    scheduledPromotions: number;
    expiredPromotions: number;
    totalRevenue: number;
    totalDiscount: number;
    totalOrders: number;
    averageDiscount: number;
  }> {
    const totalPromotions = await this.promotionsRepository.count();
    const activePromotions = await this.promotionsRepository.count({ where: { status: PromotionStatus.ACTIVE } });
    const scheduledPromotions = await this.promotionsRepository.count({ where: { status: PromotionStatus.SCHEDULED } });
    const expiredPromotions = await this.promotionsRepository.count({ where: { status: PromotionStatus.EXPIRED } });

    const analytics = await this.promotionsRepository
      .createQueryBuilder('promotion')
      .select('SUM(promotion.totalRevenue)', 'totalRevenue')
      .addSelect('SUM(promotion.totalDiscountGiven)', 'totalDiscount')
      .addSelect('SUM(promotion.totalOrders)', 'totalOrders')
      .getRawOne();

    const totalRevenue = parseFloat(analytics.totalRevenue) || 0;
    const totalDiscount = parseFloat(analytics.totalDiscount) || 0;
    const totalOrders = parseInt(analytics.totalOrders) || 0;
    const averageDiscount = totalOrders > 0 ? totalDiscount / totalOrders : 0;

    return {
      totalPromotions,
      activePromotions,
      scheduledPromotions,
      expiredPromotions,
      totalRevenue,
      totalDiscount,
      totalOrders,
      averageDiscount: Math.round(averageDiscount * 100) / 100,
    };
  }

  /**
   * Get top performing promotions
   */
  async getTopPerformers(limit: number = 10): Promise<Promotion[]> {
    return this.promotionsRepository
      .createQueryBuilder('promotion')
      .orderBy('promotion.totalRevenue', 'DESC')
      .limit(limit)
      .getMany();
  }

  /**
   * Auto-update expired promotions (run via cron)
   */
  async updateExpiredPromotions(): Promise<void> {
    const now = new Date();

    await this.promotionsRepository
      .createQueryBuilder()
      .update(Promotion)
      .set({ status: PromotionStatus.EXPIRED })
      .where('endDate < :now', { now })
      .andWhere('status IN (:...statuses)', { statuses: [PromotionStatus.ACTIVE, PromotionStatus.SCHEDULED] })
      .execute();
  }

  /**
   * Auto-activate scheduled promotions (run via cron)
   */
  async activateScheduledPromotions(): Promise<void> {
    const now = new Date();

    await this.promotionsRepository
      .createQueryBuilder()
      .update(Promotion)
      .set({ status: PromotionStatus.ACTIVE })
      .where('startDate <= :now', { now })
      .andWhere('endDate >= :now', { now })
      .andWhere('status = :status', { status: PromotionStatus.SCHEDULED })
      .execute();
  }

  /**
   * Generate unique coupon code
   */
  private generateCouponCode(prefix?: string): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = prefix || 'PROMO';
    
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return code;
  }

  /**
   * Bulk generate coupon codes
   */
  async generateBulkCoupons(
    count: number,
    promotionData: CreatePromotionDto,
    createdBy: string
  ): Promise<Promotion[]> {
    const promotions: Promotion[] = [];

    for (let i = 0; i < count; i++) {
      const couponCode = this.generateCouponCode(promotionData.codePrefix);
      
      const promotion = await this.create(
        { ...promotionData, couponCode, isSingleUse: true },
        createdBy
      );
      
      promotions.push(promotion);
    }

    return promotions;
  }
}
