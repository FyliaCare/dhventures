import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';

export enum ReviewStatus {
  PENDING = 'pending',
  PUBLISHED = 'published',
  REJECTED = 'rejected',
  FLAGGED = 'flagged',
}

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'product_id' })
  productId: string;

  @Column({ name: 'order_id', nullable: true })
  orderId: string;

  @Column({ type: 'int', width: 1 })
  rating: number; // 1-5 stars

  @Column({ type: 'text' })
  comment: string;

  @Column({ type: 'text', nullable: true })
  title: string;

  @Column({ type: 'simple-array', nullable: true })
  images: string[]; // Array of image URLs

  @Column({ name: 'is_verified_purchase', default: false })
  isVerifiedPurchase: boolean;

  @Column({ name: 'helpful_count', default: 0 })
  helpfulCount: number;

  @Column({ name: 'unhelpful_count', default: 0 })
  unhelpfulCount: number;

  @Column({
    type: 'varchar',
    default: ReviewStatus.PENDING,
  })
  status: ReviewStatus;

  @Column({ name: 'admin_reply', type: 'text', nullable: true })
  adminReply: string;

  @Column({ name: 'admin_reply_by', nullable: true })
  adminReplyBy: string;

  @Column({ name: 'admin_reply_at', type: 'datetime', nullable: true })
  adminReplyAt: Date;

  @Column({ name: 'moderated_by', nullable: true })
  moderatedBy: string;

  @Column({ name: 'moderated_at', type: 'datetime', nullable: true })
  moderatedAt: Date;

  @Column({ name: 'moderation_reason', type: 'text', nullable: true })
  moderationReason: string;

  @Column({ name: 'customer_name' })
  customerName: string;

  @Column({ name: 'customer_email' })
  customerEmail: string;

  @Column({ name: 'product_name' })
  productName: string;

  @Column({ name: 'product_image', nullable: true })
  productImage: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
