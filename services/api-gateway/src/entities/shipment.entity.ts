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
import { User } from './user.entity';

export enum ShipmentStatus {
  PENDING = 'pending',
  LABEL_CREATED = 'label_created',
  PICKED_UP = 'picked_up',
  IN_TRANSIT = 'in_transit',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  FAILED = 'failed',
  RETURNED = 'returned',
  CANCELLED = 'cancelled',
}

export enum ShippingCarrier {
  DHL_GHANA = 'DHL Ghana',
  FEDEX = 'FedEx',
  UPS = 'UPS',
  GHANA_POST = 'Ghana Post',
  SPEEDAF = 'Speedaf',
  CUSTOM = 'Custom',
}

@Entity('shipments')
export class Shipment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tracking_number', unique: true })
  trackingNumber: string;

  @Column({ name: 'order_id' })
  orderId: string;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'order_id' })
  order: Order;

  @Column({ name: 'customer_id' })
  customerId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'customer_id' })
  customer: User;

  @Column({
    type: 'text',
    default: ShipmentStatus.PENDING,
  })
  status: ShipmentStatus;

  @Column({
    type: 'text',
    default: ShippingCarrier.DHL_GHANA,
  })
  carrier: ShippingCarrier;

  @Column({ name: 'carrier_tracking_number', nullable: true })
  carrierTrackingNumber: string;

  // Origin details
  @Column({ type: 'json' })
  origin: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };

  // Destination details
  @Column({ type: 'json' })
  destination: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };

  // Package details
  @Column({ type: 'real', default: 0 })
  weight: number; // in kg

  @Column({ type: 'json', nullable: true })
  dimensions: {
    length: number; // in cm
    width: number;
    height: number;
  };

  @Column({ name: 'declared_value', type: 'real', default: 0 })
  declaredValue: number;

  @Column({ name: 'package_contents', nullable: true })
  packageContents: string;

  // Costs
  @Column({ name: 'shipping_cost', type: 'real', default: 0 })
  shippingCost: number;

  @Column({ name: 'insurance_cost', type: 'real', default: 0 })
  insuranceCost: number;

  @Column({ name: 'total_cost', type: 'real', default: 0 })
  totalCost: number;

  // Service options
  @Column({ name: 'service_level', default: 'standard' })
  serviceLevel: 'standard' | 'express' | 'same_day' | 'economy';

  @Column({ name: 'signature_required', default: false })
  signatureRequired: boolean;

  @Column({ name: 'insurance_enabled', default: false })
  insuranceEnabled: boolean;

  @Column({ name: 'notification_enabled', default: true })
  notificationEnabled: boolean;

  // Tracking
  @Column({ type: 'json', default: '[]' })
  trackingEvents: Array<{
    id: string;
    status: string;
    location: string;
    description: string;
    timestamp: Date;
    metadata?: Record<string, any>;
  }>;

  @Column({ name: 'estimated_delivery', type: 'datetime', nullable: true })
  estimatedDelivery: Date;

  @Column({ name: 'actual_delivery', type: 'datetime', nullable: true })
  actualDelivery: Date;

  @Column({ name: 'pickup_date', type: 'datetime', nullable: true })
  pickupDate: Date;

  // Label & documents
  @Column({ name: 'label_url', nullable: true })
  labelUrl: string;

  @Column({ name: 'label_format', default: 'pdf' })
  labelFormat: 'pdf' | 'png' | 'zpl';

  @Column({ name: 'commercial_invoice_url', nullable: true })
  commercialInvoiceUrl: string;

  // Delivery proof
  @Column({ name: 'delivery_signature_url', nullable: true })
  deliverySignatureUrl: string;

  @Column({ name: 'delivery_photo_url', nullable: true })
  deliveryPhotoUrl: string;

  @Column({ name: 'delivered_to', nullable: true })
  deliveredTo: string;

  // Special instructions
  @Column({ name: 'delivery_instructions', type: 'text', nullable: true })
  deliveryInstructions: string;

  @Column({ name: 'pickup_instructions', type: 'text', nullable: true })
  pickupInstructions: string;

  // Return handling
  @Column({ name: 'return_allowed', default: true })
  returnAllowed: boolean;

  @Column({ name: 'return_reason', nullable: true })
  returnReason: string;

  // Webhook tracking
  @Column({ name: 'webhook_url', nullable: true })
  webhookUrl: string;

  @Column({ name: 'last_webhook_at', type: 'datetime', nullable: true })
  lastWebhookAt: Date;

  // Metadata
  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  @Column({ type: 'json', nullable: true })
  notes: Array<{
    id: string;
    userId: string;
    message: string;
    timestamp: Date;
  }>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
