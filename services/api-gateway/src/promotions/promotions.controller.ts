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
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PromotionsService } from './promotions.service';
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { UpdatePromotionStatusDto } from './dto/update-promotion-status.dto';
import { ApplyCouponDto } from './dto/apply-coupon.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PromotionType, PromotionStatus } from '../entities/promotion.entity';

@Controller('promotions')
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) {}

  /**
   * Create a new promotion
   * POST /promotions
   */
  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createPromotionDto: CreatePromotionDto, @Request() req: any) {
    return this.promotionsService.create(createPromotionDto, req.user.userId);
  }

  /**
   * Get all promotions with filters
   * GET /promotions?status=active&type=coupon_code
   */
  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(
    @Query('status') status?: PromotionStatus,
    @Query('type') type?: PromotionType,
    @Query('active') active?: string,
    @Query('upcoming') upcoming?: string,
  ) {
    return this.promotionsService.findAll({
      status,
      type,
      active: active === 'true',
      upcoming: upcoming === 'true',
    });
  }

  /**
   * Get promotion by ID
   * GET /promotions/:id
   */
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string) {
    return this.promotionsService.findOne(id);
  }

  /**
   * Update promotion
   * PUT /promotions/:id
   */
  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() updatePromotionDto: Partial<CreatePromotionDto>,
  ) {
    return this.promotionsService.update(id, updatePromotionDto);
  }

  /**
   * Update promotion status
   * PUT /promotions/:id/status
   */
  @Put(':id/status')
  @UseGuards(JwtAuthGuard)
  async updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdatePromotionStatusDto,
  ) {
    return this.promotionsService.updateStatus(id, updateStatusDto);
  }

  /**
   * Delete promotion
   * DELETE /promotions/:id
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.promotionsService.remove(id);
  }

  /**
   * Apply coupon code
   * POST /promotions/apply-coupon
   */
  @Post('apply-coupon')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async applyCoupon(@Body() applyCouponDto: ApplyCouponDto) {
    return this.promotionsService.applyCoupon(applyCouponDto);
  }

  /**
   * Get active promotions for a product
   * GET /promotions/product/:productId
   */
  @Get('product/:productId')
  async getProductPromotions(@Param('productId') productId: string) {
    return this.promotionsService.getActivePromotionsForProduct(productId);
  }

  /**
   * Get promotion statistics
   * GET /promotions/stats/summary
   */
  @Get('stats/summary')
  @UseGuards(JwtAuthGuard)
  async getStatistics() {
    return this.promotionsService.getStatistics();
  }

  /**
   * Get top performing promotions
   * GET /promotions/stats/top-performers
   */
  @Get('stats/top-performers')
  @UseGuards(JwtAuthGuard)
  async getTopPerformers(@Query('limit') limit?: number) {
    return this.promotionsService.getTopPerformers(limit ? parseInt(limit.toString()) : 10);
  }

  /**
   * Generate bulk coupon codes
   * POST /promotions/bulk-generate
   */
  @Post('bulk-generate')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async generateBulkCoupons(
    @Body() body: { count: number; promotionData: CreatePromotionDto },
    @Request() req: any,
  ) {
    return this.promotionsService.generateBulkCoupons(
      body.count,
      body.promotionData,
      req.user.userId
    );
  }
}
