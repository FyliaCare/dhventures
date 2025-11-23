import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientKafka } from '@nestjs/microservices';
import { Payment, PaymentMethod, PaymentStatus } from '../entities/payment.entity';
import { Order, OrderStatus } from '../entities/order.entity';
import { v4 as uuidv4 } from 'uuid';

export interface CreatePaymentDto {
  orderId: string;
  method: PaymentMethod;
  amount: number;
  currencyCode?: string;
  gateway?: string;
  metadata?: Record<string, any>;
}

export interface PaymentGatewayResponse {
  success: boolean;
  transactionId?: string;
  errorMessage?: string;
  metadata?: Record<string, any>;
}

export interface RefundPaymentDto {
  amount?: number; // If not provided, full refund
  reason: string;
}

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @Inject('KAFKA_CLIENT')
    private readonly kafkaClient: ClientKafka,
  ) {}

  /**
   * Generate unique transaction ID
   */
  private generateTransactionId(): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `TXN-${timestamp}-${random}`;
  }

  /**
   * Process payment through gateway (stub)
   * TODO: Integrate with actual payment gateways
   */
  private async processPaymentGateway(
    payment: Payment,
  ): Promise<PaymentGatewayResponse> {
    // This is a stub - actual implementation would call external APIs
    // For Stripe, MTN MOMO, Vodafone Cash, etc.

    switch (payment.gateway) {
      case 'stripe':
        return await this.processStripePayment(payment);
      case 'mtn_momo':
        return await this.processMTNMoMoPayment(payment);
      case 'vodafone_cash':
        return await this.processVodafoneCashPayment(payment);
      case 'bank_transfer':
        return { success: true }; // Manual verification required
      case 'cash_on_delivery':
        return { success: true }; // No processing needed
      default:
        throw new BadRequestException('Unsupported payment gateway');
    }
  }

  /**
   * Stripe payment processing (stub)
   */
  private async processStripePayment(
    payment: Payment,
  ): Promise<PaymentGatewayResponse> {
    // TODO: Implement Stripe SDK integration
    // const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    // const paymentIntent = await stripe.paymentIntents.create({...});

    return {
      success: true,
      transactionId: `stripe_${uuidv4()}`,
      metadata: {
        provider: 'stripe',
      },
    };
  }

  /**
   * MTN Mobile Money processing (stub)
   */
  private async processMTNMoMoPayment(
    payment: Payment,
  ): Promise<PaymentGatewayResponse> {
    // TODO: Implement MTN MOMO API integration
    // const momo = new MTNMoMo(config);
    // const result = await momo.requestToPay({...});

    return {
      success: true,
      transactionId: `mtn_${uuidv4()}`,
      metadata: {
        provider: 'mtn_momo',
      },
    };
  }

  /**
   * Vodafone Cash processing (stub)
   */
  private async processVodafoneCashPayment(
    payment: Payment,
  ): Promise<PaymentGatewayResponse> {
    // TODO: Implement Vodafone Cash API integration

    return {
      success: true,
      transactionId: `vodafone_${uuidv4()}`,
      metadata: {
        provider: 'vodafone_cash',
      },
    };
  }

  /**
   * Create and process payment
   */
  async create(createPaymentDto: CreatePaymentDto): Promise<Payment> {
    // Verify order exists
    const order = await this.orderRepository.findOne({
      where: { id: createPaymentDto.orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Verify order is not already paid
    if (order.status === OrderStatus.CONFIRMED) {
      throw new BadRequestException('Order is already paid');
    }

    // Create payment record
    const payment = this.paymentRepository.create({
      orderId: createPaymentDto.orderId,
      transactionId: this.generateTransactionId(),
      method: createPaymentDto.method,
      status: PaymentStatus.PENDING,
      amount: createPaymentDto.amount,
      currencyCode: createPaymentDto.currencyCode || order.currencyCode,
      gateway: createPaymentDto.gateway,
      metadata: createPaymentDto.metadata,
    });

    const savedPayment = await this.paymentRepository.save(payment);

    // Process payment asynchronously
    this.processPayment(savedPayment.id);

    return savedPayment;
  }

  /**
   * Process payment (async)
   */
  private async processPayment(paymentId: string): Promise<void> {
    try {
      const payment = await this.findById(paymentId);

      // Update status to processing
      payment.status = PaymentStatus.PROCESSING;
      await this.paymentRepository.save(payment);

      // Process through gateway
      const result = await this.processPaymentGateway(payment);

      if (result.success) {
        // Payment succeeded
        payment.status = PaymentStatus.SUCCEEDED;
        payment.gatewayTransactionId = result.transactionId || '';
        payment.processedAt = new Date();

        if (result.metadata) {
          payment.metadata = {
            ...payment.metadata,
            ...result.metadata,
          };
        }

        await this.paymentRepository.save(payment);

        // Update order status
        await this.orderRepository.update(
          { id: payment.orderId },
          { status: OrderStatus.CONFIRMED },
        );

        // Publish payment success event
        this.kafkaClient.emit('payment.succeeded', {
          paymentId: payment.id,
          orderId: payment.orderId,
          amount: payment.amount,
          method: payment.method,
          timestamp: new Date().toISOString(),
        });

        // Trigger fulfillment
        this.kafkaClient.emit('order.ready_for_fulfillment', {
          orderId: payment.orderId,
          timestamp: new Date().toISOString(),
        });
      } else {
        // Payment failed
        payment.status = PaymentStatus.FAILED;
        payment.errorMessage = result.errorMessage || 'Payment processing failed';
        await this.paymentRepository.save(payment);

        // Publish payment failed event
        this.kafkaClient.emit('payment.failed', {
          paymentId: payment.id,
          orderId: payment.orderId,
          errorMessage: payment.errorMessage,
          timestamp: new Date().toISOString(),
        });
      }
    } catch (error) {
      // Handle processing error
      const payment = await this.findById(paymentId);
      payment.status = PaymentStatus.FAILED;
      payment.errorMessage = error.message;
      await this.paymentRepository.save(payment);
    }
  }

  /**
   * Find payment by ID
   */
  async findById(id: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: ['order'],
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  /**
   * Find payment by transaction ID
   */
  async findByTransactionId(transactionId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { transactionId },
      relations: ['order'],
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  /**
   * Get order payments
   */
  async findByOrderId(orderId: string): Promise<Payment[]> {
    return await this.paymentRepository.find({
      where: { orderId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Refund payment
   */
  async refund(id: string, refundDto: RefundPaymentDto): Promise<Payment> {
    const payment = await this.findById(id);

    if (payment.status !== PaymentStatus.SUCCEEDED) {
      throw new BadRequestException('Only successful payments can be refunded');
    }

    // TODO: Process refund through gateway
    // For now, just update status

    payment.status = PaymentStatus.REFUNDED;
    payment.metadata = {
      ...payment.metadata,
      refund: {
        amount: refundDto.amount || payment.amount,
        reason: refundDto.reason,
        refundedAt: new Date().toISOString(),
      },
    };

    const refundedPayment = await this.paymentRepository.save(payment);

    // Update order status
    await this.orderRepository.update(
      { id: payment.orderId },
      { status: OrderStatus.REFUNDED },
    );

    // Publish refund event
    this.kafkaClient.emit('payment.refunded', {
      paymentId: payment.id,
      orderId: payment.orderId,
      amount: refundDto.amount || payment.amount,
      reason: refundDto.reason,
      timestamp: new Date().toISOString(),
    });

    return refundedPayment;
  }

  /**
   * Handle payment webhook (for async gateway callbacks)
   */
  async handleWebhook(
    gateway: string,
    payload: Record<string, any>,
  ): Promise<void> {
    // TODO: Verify webhook signature based on gateway
    // Process webhook payload and update payment status

    switch (gateway) {
      case 'stripe':
        await this.handleStripeWebhook(payload);
        break;
      case 'mtn_momo':
        await this.handleMTNWebhook(payload);
        break;
      case 'vodafone_cash':
        await this.handleVodafoneWebhook(payload);
        break;
      default:
        throw new BadRequestException('Unknown gateway');
    }
  }

  /**
   * Handle Stripe webhook
   */
  private async handleStripeWebhook(payload: Record<string, any>): Promise<void> {
    // TODO: Implement Stripe webhook handling
    // Verify signature, extract event, update payment status
  }

  /**
   * Handle MTN MOMO webhook
   */
  private async handleMTNWebhook(payload: Record<string, any>): Promise<void> {
    // TODO: Implement MTN MOMO webhook handling
  }

  /**
   * Handle Vodafone Cash webhook
   */
  private async handleVodafoneWebhook(payload: Record<string, any>): Promise<void> {
    // TODO: Implement Vodafone Cash webhook handling
  }

  /**
   * Get payment statistics
   */
  async getStatistics(startDate?: Date, endDate?: Date): Promise<{
    totalTransactions: number;
    successfulTransactions: number;
    failedTransactions: number;
    totalRevenue: number;
    averageTransactionValue: number;
  }> {
    const query = this.paymentRepository.createQueryBuilder('payment');

    if (startDate) {
      query.andWhere('payment.createdAt >= :startDate', { startDate });
    }

    if (endDate) {
      query.andWhere('payment.createdAt <= :endDate', { endDate });
    }

    const [
      totalTransactions,
      successfulTransactions,
      failedTransactions,
      revenueResult,
    ] = await Promise.all([
      query.getCount(),
      query.clone().andWhere('payment.status = :status', { status: PaymentStatus.SUCCEEDED }).getCount(),
      query.clone().andWhere('payment.status = :status', { status: PaymentStatus.FAILED }).getCount(),
      query.clone()
        .andWhere('payment.status = :status', { status: PaymentStatus.SUCCEEDED })
        .select('SUM(payment.amount)', 'total')
        .addSelect('AVG(payment.amount)', 'average')
        .getRawOne(),
    ]);

    return {
      totalTransactions,
      successfulTransactions,
      failedTransactions,
      totalRevenue: Number(revenueResult?.total || 0),
      averageTransactionValue: Number(revenueResult?.average || 0),
    };
  }
}
