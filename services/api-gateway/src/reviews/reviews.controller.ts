import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { Review, ReviewStatus } from './review.entity';

@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  async create(@Body() createReviewDto: any): Promise<Review> {
    return this.reviewsService.create(createReviewDto);
  }

  @Get()
  async findAll(@Query() query: any): Promise<{ reviews: Review[]; total: number; stats: any }> {
    return this.reviewsService.findAll(query);
  }

  @Get('statistics')
  async getStatistics(): Promise<any> {
    return this.reviewsService.getStatistics();
  }

  @Get('product/:productId')
  async findByProduct(@Param('productId') productId: string): Promise<Review[]> {
    return this.reviewsService.findByProduct(productId);
  }

  @Get('product/:productId/rating')
  async getProductRating(@Param('productId') productId: string): Promise<any> {
    return this.reviewsService.getProductRating(productId);
  }

  @Get('user/:userId')
  async findByUser(@Param('userId') userId: string): Promise<Review[]> {
    return this.reviewsService.findByUser(userId);
  }

  @Get('top-rated')
  async getTopRatedProducts(@Query('limit') limit?: number): Promise<any[]> {
    return this.reviewsService.getTopRatedProducts(limit || 10);
  }

  @Get('recent')
  async getRecentReviews(@Query('limit') limit?: number): Promise<Review[]> {
    return this.reviewsService.getRecentReviews(limit || 10);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Review> {
    return this.reviewsService.findOne(id);
  }

  @Put(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: ReviewStatus; moderatorId: string; reason?: string }
  ): Promise<Review> {
    return this.reviewsService.updateStatus(id, body.status, body.moderatorId, body.reason);
  }

  @Put('bulk/status')
  async bulkUpdateStatus(
    @Body() body: { ids: string[]; status: ReviewStatus; moderatorId: string }
  ): Promise<{ updated: number }> {
    return this.reviewsService.bulkUpdateStatus(body.ids, body.status, body.moderatorId);
  }

  @Post(':id/reply')
  async addReply(
    @Param('id') id: string,
    @Body() body: { reply: string; adminId: string; adminName: string }
  ): Promise<Review> {
    return this.reviewsService.addReply(id, body.reply, body.adminId, body.adminName);
  }

  @Post(':id/helpful')
  async markHelpful(
    @Param('id') id: string,
    @Body() body: { helpful: boolean }
  ): Promise<Review> {
    return this.reviewsService.markHelpful(id, body.helpful);
  }

  @Delete(':id')
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    await this.reviewsService.delete(id);
    return { message: 'Review deleted successfully' };
  }

  @Delete('bulk/delete')
  async bulkDelete(@Body() body: { ids: string[] }): Promise<{ deleted: number }> {
    return this.reviewsService.bulkDelete(body.ids);
  }
}
