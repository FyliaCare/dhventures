import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { Review, ReviewStatus } from './review.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
  ) {}

  async create(createReviewDto: any): Promise<Review> {
    const { userId, productId, orderId, rating, comment, title, images, customerName, customerEmail, productName, productImage, isVerifiedPurchase } = createReviewDto;

    if (rating < 1 || rating > 5) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    const review = this.reviewRepository.create({
      userId,
      productId,
      orderId,
      rating,
      comment,
      title,
      images: images || [],
      customerName,
      customerEmail,
      productName,
      productImage,
      isVerifiedPurchase: isVerifiedPurchase || false,
      status: ReviewStatus.PENDING,
      helpfulCount: 0,
      unhelpfulCount: 0,
    });

    return this.reviewRepository.save(review);
  }

  async findAll(query: any): Promise<{ reviews: Review[]; total: number; stats: any }> {
    const { status, rating, productId, userId, search, page = 1, limit = 20, sortBy = 'createdAt', order = 'DESC' } = query;

    const queryBuilder = this.reviewRepository.createQueryBuilder('review');

    if (status) {
      if (Array.isArray(status)) {
        queryBuilder.andWhere('review.status IN (:...status)', { status });
      } else {
        queryBuilder.andWhere('review.status = :status', { status });
      }
    }

    if (rating) {
      queryBuilder.andWhere('review.rating = :rating', { rating: parseInt(rating) });
    }

    if (productId) {
      queryBuilder.andWhere('review.productId = :productId', { productId });
    }

    if (userId) {
      queryBuilder.andWhere('review.userId = :userId', { userId });
    }

    if (search) {
      queryBuilder.andWhere(
        '(review.comment LIKE :search OR review.title LIKE :search OR review.customerName LIKE :search OR review.productName LIKE :search)',
        { search: `%${search}%` }
      );
    }

    const total = await queryBuilder.getCount();

    const reviews = await queryBuilder
      .orderBy(`review.${sortBy}`, order as 'ASC' | 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    const stats = await this.getStatistics();

    return { reviews, total, stats };
  }

  async findOne(id: string): Promise<Review> {
    const review = await this.reviewRepository.findOne({ where: { id } });
    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }
    return review;
  }

  async findByProduct(productId: string): Promise<Review[]> {
    return this.reviewRepository.find({
      where: { productId, status: ReviewStatus.PUBLISHED },
      order: { createdAt: 'DESC' },
    });
  }

  async findByUser(userId: string): Promise<Review[]> {
    return this.reviewRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async updateStatus(id: string, status: ReviewStatus, moderatorId: string, reason?: string): Promise<Review> {
    const review = await this.findOne(id);
    
    review.status = status;
    review.moderatedBy = moderatorId;
    review.moderatedAt = new Date();
    
    if (reason) {
      review.moderationReason = reason;
    }

    return this.reviewRepository.save(review);
  }

  async bulkUpdateStatus(ids: string[], status: ReviewStatus, moderatorId: string): Promise<{ updated: number }> {
    const result = await this.reviewRepository.update(
      { id: In(ids) },
      {
        status,
        moderatedBy: moderatorId,
        moderatedAt: new Date(),
      }
    );

    return { updated: result.affected || 0 };
  }

  async addReply(id: string, reply: string, adminId: string, adminName: string): Promise<Review> {
    const review = await this.findOne(id);
    
    review.adminReply = reply;
    review.adminReplyBy = adminName;
    review.adminReplyAt = new Date();

    return this.reviewRepository.save(review);
  }

  async markHelpful(id: string, helpful: boolean): Promise<Review> {
    const review = await this.findOne(id);
    
    if (helpful) {
      review.helpfulCount += 1;
    } else {
      review.unhelpfulCount += 1;
    }

    return this.reviewRepository.save(review);
  }

  async delete(id: string): Promise<void> {
    const review = await this.findOne(id);
    await this.reviewRepository.remove(review);
  }

  async bulkDelete(ids: string[]): Promise<{ deleted: number }> {
    const result = await this.reviewRepository.delete({ id: In(ids) });
    return { deleted: result.affected || 0 };
  }

  async getStatistics(): Promise<any> {
    const total = await this.reviewRepository.count();
    const published = await this.reviewRepository.count({ where: { status: ReviewStatus.PUBLISHED } });
    const pending = await this.reviewRepository.count({ where: { status: ReviewStatus.PENDING } });
    const rejected = await this.reviewRepository.count({ where: { status: ReviewStatus.REJECTED } });
    const flagged = await this.reviewRepository.count({ where: { status: ReviewStatus.FLAGGED } });

    const avgRatingResult = await this.reviewRepository
      .createQueryBuilder('review')
      .select('AVG(review.rating)', 'avg')
      .where('review.status = :status', { status: ReviewStatus.PUBLISHED })
      .getRawOne();

    const avgRating = avgRatingResult?.avg ? parseFloat(avgRatingResult.avg).toFixed(1) : '0.0';

    // Rating distribution
    const ratingDistribution = await Promise.all([
      this.reviewRepository.count({ where: { rating: 5, status: ReviewStatus.PUBLISHED } }),
      this.reviewRepository.count({ where: { rating: 4, status: ReviewStatus.PUBLISHED } }),
      this.reviewRepository.count({ where: { rating: 3, status: ReviewStatus.PUBLISHED } }),
      this.reviewRepository.count({ where: { rating: 2, status: ReviewStatus.PUBLISHED } }),
      this.reviewRepository.count({ where: { rating: 1, status: ReviewStatus.PUBLISHED } }),
    ]);

    const fiveStarPercentage = total > 0 ? ((ratingDistribution[0] / total) * 100).toFixed(0) : '0';

    const verifiedPurchases = await this.reviewRepository.count({ where: { isVerifiedPurchase: true } });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const reviewsToday = await this.reviewRepository.count({
      where: {
        createdAt: Between(today, new Date()),
      },
    });

    return {
      total,
      published,
      pending,
      rejected,
      flagged,
      avgRating: parseFloat(avgRating),
      ratingDistribution: {
        5: ratingDistribution[0],
        4: ratingDistribution[1],
        3: ratingDistribution[2],
        2: ratingDistribution[3],
        1: ratingDistribution[4],
      },
      fiveStarPercentage: parseInt(fiveStarPercentage),
      verifiedPurchases,
      reviewsToday,
    };
  }

  async getProductRating(productId: string): Promise<any> {
    const reviews = await this.reviewRepository.find({
      where: { productId, status: ReviewStatus.PUBLISHED },
    });

    if (reviews.length === 0) {
      return {
        productId,
        avgRating: 0,
        totalReviews: 0,
        ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      };
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const avgRating = (totalRating / reviews.length).toFixed(1);

    const ratingDistribution = {
      5: reviews.filter(r => r.rating === 5).length,
      4: reviews.filter(r => r.rating === 4).length,
      3: reviews.filter(r => r.rating === 3).length,
      2: reviews.filter(r => r.rating === 2).length,
      1: reviews.filter(r => r.rating === 1).length,
    };

    return {
      productId,
      avgRating: parseFloat(avgRating),
      totalReviews: reviews.length,
      ratingDistribution,
    };
  }

  async getTopRatedProducts(limit: number = 10): Promise<any[]> {
    const result = await this.reviewRepository
      .createQueryBuilder('review')
      .select('review.productId', 'productId')
      .addSelect('review.productName', 'productName')
      .addSelect('review.productImage', 'productImage')
      .addSelect('AVG(review.rating)', 'avgRating')
      .addSelect('COUNT(review.id)', 'reviewCount')
      .where('review.status = :status', { status: ReviewStatus.PUBLISHED })
      .groupBy('review.productId')
      .addGroupBy('review.productName')
      .addGroupBy('review.productImage')
      .orderBy('avgRating', 'DESC')
      .limit(limit)
      .getRawMany();

    return result.map(item => ({
      productId: item.productId,
      productName: item.productName,
      productImage: item.productImage,
      avgRating: parseFloat(item.avgRating).toFixed(1),
      reviewCount: parseInt(item.reviewCount),
    }));
  }

  async getRecentReviews(limit: number = 10): Promise<Review[]> {
    return this.reviewRepository.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
