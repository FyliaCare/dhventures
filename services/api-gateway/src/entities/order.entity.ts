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
import { User } from './user.entity';
import { OrderItem } from './order-item.entity';
import { Payment } from './payment.entity';

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export enum FulfillmentStatus {
  UNFULFILLED = 'unfulfilled',
  PARTIALLY_FULFILLED = 'partially_fulfilled',
  FULFILLED = 'fulfilled',
}

@Entity('orders')
@Index(['orderNumber'], { unique: true })
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'order_number', unique: true })
  orderNumber: string;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => User, (user) => user.orders)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'varchar', default: 'pending' })
  status: OrderStatus;

  @Column({ type: 'varchar', default: 'unfulfilled' })
  fulfillmentStatus: FulfillmentStatus;

  @Column({ name: 'currency_code', default: 'USD' })
  currencyCode: string;

  @Column({ name: 'subtotal', type: 'real' /* was decimal */ })
  subtotal: number;

  @Column({ name: 'tax_total', type: 'real' /* was decimal */, default: 0 })
  taxTotal: number;

  @Column({ name: 'shipping_total', type: 'real' /* was decimal */, default: 0 })
  shippingTotal: number;

  @Column({ name: 'discount_total', type: 'real' /* was decimal */, default: 0 })
  discountTotal: number;

  @Column({ name: 'total', type: 'real' /* was decimal */ })
  total: number;

  @Column({ type: 'simple-json', nullable: true })
  shipping_address: Record<string, any>;

  @Column({ type: 'simple-json', nullable: true })
  billing_address: Record<string, any>;

  @Column({ name: 'customer_email' })
  customerEmail: string;

  @Column({ name: 'customer_phone', nullable: true })
  customerPhone: string;

  @Column({ name: 'shipping_method', nullable: true })
  shippingMethod: string;

  @Column({ name: 'tracking_number', nullable: true })
  trackingNumber: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'simple-json', nullable: true })
  metadata: Record<string, any>;

  @OneToMany(() => OrderItem, (item) => item.order)
  items: OrderItem[];

  @OneToMany(() => Payment, (payment) => payment.order)
  payments: Payment[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
