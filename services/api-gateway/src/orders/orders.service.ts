import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  Optional,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ClientKafka } from '@nestjs/microservices';
import { Order, OrderStatus, FulfillmentStatus } from '../entities/order.entity';
import { OrderItem } from '../entities/order-item.entity';
import { User } from '../entities/user.entity';
import { Product } from '../entities/product.entity';
import { InventoryService } from '../inventory/inventory.service';

export interface CreateOrderDto {
  userId: string;
  items: {
    productId: string;
    variantId?: string;
    sku: string;
    quantity: number;
    unitPrice: number;
  }[];
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state?: string;
    postalCode?: string;
    country: string;
  };
  billingAddress?: Record<string, any>;
  customerEmail: string;
  customerPhone?: string;
  shippingMethod?: string;
  notes?: string;
}

export interface UpdateOrderStatusDto {
  status: OrderStatus;
  notes?: string;
}

export interface OrderFilters {
  userId?: string;
  status?: OrderStatus;
  fulfillmentStatus?: FulfillmentStatus;
  startDate?: Date;
  endDate?: Date;
}

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly dataSource: DataSource,
    private readonly inventoryService: InventoryService,
    @Optional()
    @Inject('KAFKA_CLIENT')
    private readonly kafkaClient?: ClientKafka,
  ) {}

  /**
   * Generate unique order number
   */
  private async generateOrderNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await this.orderRepository.count();
    return `ORD-${year}-${String(count + 1).padStart(6, '0')}`;
  }

  /**
   * Calculate order totals
   */
  private calculateTotals(items: Array<{ quantity: number; unitPrice: number }>) {
    const subtotal = items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
    const taxTotal = subtotal * 0.125; // 12.5% VAT (Ghana)
    const shippingTotal = 0; // TODO: Calculate based on shipping method
    const discountTotal = 0; // TODO: Apply discount codes
    const total = subtotal + taxTotal + shippingTotal - discountTotal;

    return {
      subtotal: Number(subtotal.toFixed(2)),
      taxTotal: Number(taxTotal.toFixed(2)),
      shippingTotal: Number(shippingTotal.toFixed(2)),
      discountTotal: Number(discountTotal.toFixed(2)),
      total: Number(total.toFixed(2)),
    };
  }

  /**
   * Reserve inventory for order items
   */
  private async reserveInventory(
    orderId: string,
    items: Array<{ sku: string; quantity: number }>,
  ): Promise<void> {
    for (const item of items) {
      try {
        // Call inventory service directly via HTTP
        await this.inventoryService.reserveStock({
          sku: item.sku,
          quantity: item.quantity,
          orderId: orderId,
        });
        
        // Also emit Kafka event if available
        if (this.kafkaClient) {
          this.kafkaClient.emit('inventory.reserve', {
            orderId,
            sku: item.sku,
            quantity: item.quantity,
            timestamp: new Date().toISOString(),
          });
        }
      } catch (error) {
        throw new BadRequestException(
          `Failed to reserve inventory for SKU ${item.sku}: ${error.message}`,
        );
      }
    }
  }

  /**
   * Create a new order
   */
  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Verify user exists
      const user = await this.userRepository.findOne({
        where: { id: createOrderDto.userId },
      });

      if (!user) {
        throw new NotFoundException('User not found');
      }

      // Verify all products exist
      for (const item of createOrderDto.items) {
        const product = await this.productRepository.findOne({
          where: { id: item.productId },
        });

        if (!product) {
          throw new NotFoundException(`Product ${item.productId} not found`);
        }
      }

      // Generate order number
      const orderNumber = await this.generateOrderNumber();

      // Calculate totals
      const totals = this.calculateTotals(createOrderDto.items);

      // Create order
      const order = this.orderRepository.create({
        orderNumber,
        userId: createOrderDto.userId,
        status: OrderStatus.PENDING,
        fulfillmentStatus: FulfillmentStatus.UNFULFILLED,
        currencyCode: 'GHS', // TODO: Get from user preferences
        ...totals,
        shipping_address: createOrderDto.shippingAddress,
        billing_address: createOrderDto.billingAddress || createOrderDto.shippingAddress,
        customerEmail: createOrderDto.customerEmail,
        customerPhone: createOrderDto.customerPhone,
        shippingMethod: createOrderDto.shippingMethod,
        notes: createOrderDto.notes,
      });

      const savedOrder = await queryRunner.manager.save(order);

      // Create order items
      const orderItems = createOrderDto.items.map((item) => {
        const totalPrice = item.quantity * item.unitPrice;
        return this.orderItemRepository.create({
          orderId: savedOrder.id,
          productId: item.productId,
          variantId: item.variantId,
          sku: item.sku,
          productName: '', // TODO: Get from product
          variantName: item.variantId ? '' : undefined,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice,
          quantityFulfilled: 0,
        });
      });

      await queryRunner.manager.save(orderItems);

      // Reserve inventory
      await this.reserveInventory(
        savedOrder.id,
        createOrderDto.items.map((item) => ({
          sku: item.sku,
          quantity: item.quantity,
        })),
      );

      // Publish order created event
      if (this.kafkaClient) {
        this.kafkaClient.emit('order.created', {
          orderId: savedOrder.id,
          orderNumber: savedOrder.orderNumber,
          userId: savedOrder.userId,
          total: savedOrder.total,
          items: createOrderDto.items,
          timestamp: new Date().toISOString(),
        });
      }

      await queryRunner.commitTransaction();

      // Load order with items
      return await this.findById(savedOrder.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Find order by ID
   */
  async findById(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['items', 'payments', 'user'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  /**
   * Find order by order number
   */
  async findByOrderNumber(orderNumber: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { orderNumber },
      relations: ['items', 'payments', 'user'],
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return order;
  }

  /**
   * Get user orders
   */
  async findUserOrders(
    userId: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<{ data: Order[]; total: number; page: number; limit: number }> {
    const [data, total] = await this.orderRepository.findAndCount({
      where: { userId },
      relations: ['items'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, total, page, limit };
  }

  /**
   * List all orders with filters
   */
  async findAll(
    page: number = 1,
    limit: number = 50,
    filters?: OrderFilters,
  ): Promise<{ data: Order[]; total: number; page: number; limit: number }> {
    const query = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('order.user', 'user');

    if (filters?.userId) {
      query.andWhere('order.userId = :userId', { userId: filters.userId });
    }

    if (filters?.status) {
      query.andWhere('order.status = :status', { status: filters.status });
    }

    if (filters?.fulfillmentStatus) {
      query.andWhere('order.fulfillmentStatus = :fulfillmentStatus', {
        fulfillmentStatus: filters.fulfillmentStatus,
      });
    }

    if (filters?.startDate) {
      query.andWhere('order.createdAt >= :startDate', {
        startDate: filters.startDate,
      });
    }

    if (filters?.endDate) {
      query.andWhere('order.createdAt <= :endDate', {
        endDate: filters.endDate,
      });
    }

    const [data, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('order.createdAt', 'DESC')
      .getManyAndCount();

    return { data, total, page, limit };
  }

  /**
   * Update order status
   */
  async updateStatus(
    id: string,
    updateDto: UpdateOrderStatusDto,
  ): Promise<Order> {
    const order = await this.findById(id);

    order.status = updateDto.status;
    if (updateDto.notes) {
      order.notes = order.notes
        ? `${order.notes}\n${updateDto.notes}`
        : updateDto.notes;
    }

    const updatedOrder = await this.orderRepository.save(order);

    // Publish status update event
    if (this.kafkaClient) {
      this.kafkaClient.emit('order.status.updated', {
        orderId: order.id,
        orderNumber: order.orderNumber,
        oldStatus: order.status,
        newStatus: updateDto.status,
        timestamp: new Date().toISOString(),
      });
    }

    return updatedOrder;
  }

  /**
   * Update fulfillment status
   */
  async updateFulfillmentStatus(
    id: string,
    fulfillmentStatus: FulfillmentStatus,
  ): Promise<Order> {
    const order = await this.findById(id);

    order.fulfillmentStatus = fulfillmentStatus;

    return await this.orderRepository.save(order);
  }

  /**
   * Cancel order
   */
  async cancel(id: string, reason?: string): Promise<Order> {
    const order = await this.findById(id);

    if (order.status === OrderStatus.DELIVERED) {
      throw new BadRequestException('Cannot cancel delivered order');
    }

    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('Order is already cancelled');
    }

    order.status = OrderStatus.CANCELLED;
    if (reason) {
      order.notes = order.notes ? `${order.notes}\nCancellation reason: ${reason}` : reason;
    }

    // Release reserved inventory
    if (this.kafkaClient) {
      this.kafkaClient.emit('inventory.release', {
        orderId: order.id,
        items: order.items.map((item) => ({
          sku: item.sku,
          quantity: item.quantity,
        })),
        timestamp: new Date().toISOString(),
      });
    }

    // Publish cancellation event
    if (this.kafkaClient) {
      this.kafkaClient.emit('order.cancelled', {
        orderId: order.id,
        orderNumber: order.orderNumber,
        reason,
        timestamp: new Date().toISOString(),
      });
    }

    return await this.orderRepository.save(order);
  }

  /**
   * Add tracking number
   */
  async addTracking(id: string, trackingNumber: string): Promise<Order> {
    const order = await this.findById(id);

    order.trackingNumber = trackingNumber;
    order.status = OrderStatus.SHIPPED;

    return await this.orderRepository.save(order);
  }

  /**
   * Get order statistics
   */
  async getStatistics(userId?: string): Promise<{
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalRevenue: number;
  }> {
    const query = this.orderRepository.createQueryBuilder('order');

    if (userId) {
      query.where('order.userId = :userId', { userId });
    }

    const [totalOrders, pendingOrders, completedOrders, revenueResult] =
      await Promise.all([
        query.getCount(),
        query.clone().andWhere('order.status = :status', { status: OrderStatus.PENDING }).getCount(),
        query.clone().andWhere('order.status = :status', { status: OrderStatus.DELIVERED }).getCount(),
        query.clone().andWhere('order.status = :status', { status: OrderStatus.DELIVERED })
          .select('SUM(order.total)', 'total')
          .getRawOne(),
      ]);

    return {
      totalOrders,
      pendingOrders,
      completedOrders,
      totalRevenue: Number(revenueResult?.total || 0),
    };
  }
}
