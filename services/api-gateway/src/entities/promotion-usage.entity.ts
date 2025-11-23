import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Promotion } from './promotion.entity';

@Entity('promotion_usage')
export class PromotionUsage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'promotion_id' })
  promotionId: string;

  @ManyToOne(() => Promotion)
  @JoinColumn({ name: 'promotion_id' })
  promotion: Promotion;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'order_id' })
  orderId: string;

  @Column({ name: 'discount_amount', type: 'real' })
  discountAmount: number;

  @Column({ name: 'original_amount', type: 'real' })
  originalAmount: number;

  @Column({ name: 'final_amount', type: 'real' })
  finalAmount: number;

  @Column({ name: 'coupon_code', nullable: true })
  couponCode: string;

  @CreateDateColumn({ name: 'used_at' })
  usedAt: Date;
}
