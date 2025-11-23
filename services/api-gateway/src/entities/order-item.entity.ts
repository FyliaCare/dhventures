import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from './order.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'order_id' })
  orderId: string;

  @ManyToOne(() => Order, (order) => order.items)
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ name: 'product_id' })
  productId: string;

  @Column({ name: 'variant_id', nullable: true })
  variantId: string;

  @Column()
  sku: string;

  @Column({ name: 'product_name' })
  productName: string;

  @Column({ name: 'variant_name', nullable: true })
  variantName: string;

  @Column({ type: 'int' })
  quantity: number;

  @Column({ name: 'unit_price', type: 'real' /* was decimal */ })
  unitPrice: number;

  @Column({ name: 'total_price', type: 'real' /* was decimal */ })
  totalPrice: number;

  @Column({ type: 'simple-json', nullable: true })
  attributes: Record<string, any>;

  @Column({ name: 'quantity_fulfilled', type: 'int', default: 0 })
  quantityFulfilled: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
