import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shipment, ShipmentStatus, ShippingCarrier } from '../entities/shipment.entity';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentStatusDto } from './dto/update-shipment-status.dto';
import { CalculateRateDto } from './dto/calculate-rate.dto';
import { v4 as uuidv4 } from 'uuid';

export interface RateQuote {
  carrier: ShippingCarrier;
  serviceLevel: string;
  cost: number;
  estimatedDays: number;
  currency: string;
  features: string[];
}

interface TrackingUpdate {
  status: ShipmentStatus;
  location: string;
  description: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

@Injectable()
export class ShipmentsService {
  constructor(
    @InjectRepository(Shipment)
    private shipmentsRepository: Repository<Shipment>,
  ) {}

  /**
   * Create a new shipment
   */
  async create(createShipmentDto: CreateShipmentDto, customerId: string): Promise<Shipment> {
    // Generate tracking number
    const trackingNumber = this.generateTrackingNumber();

    // Calculate shipping cost if not provided
    const shippingCost = await this.calculateShippingCost(
      createShipmentDto.carrier,
      createShipmentDto.origin,
      createShipmentDto.destination,
      createShipmentDto.weight,
      createShipmentDto.serviceLevel || 'standard'
    );

    // Calculate insurance cost
    const insuranceCost = createShipmentDto.insuranceEnabled && createShipmentDto.declaredValue
      ? this.calculateInsuranceCost(createShipmentDto.declaredValue)
      : 0;

    const totalCost = shippingCost + insuranceCost;

    // Create initial tracking event
    const initialEvent = {
      id: uuidv4(),
      status: 'Shipment Created',
      location: createShipmentDto.origin.city,
      description: `Shipment created and ready for pickup`,
      timestamp: new Date(),
    };

    // Estimate delivery date
    const estimatedDelivery = this.calculateEstimatedDelivery(
      createShipmentDto.carrier,
      createShipmentDto.serviceLevel || 'standard'
    );

    const shipment = this.shipmentsRepository.create({
      trackingNumber,
      orderId: createShipmentDto.orderId,
      customerId,
      status: ShipmentStatus.PENDING,
      carrier: createShipmentDto.carrier,
      origin: createShipmentDto.origin,
      destination: createShipmentDto.destination,
      weight: createShipmentDto.weight,
      dimensions: createShipmentDto.dimensions,
      declaredValue: createShipmentDto.declaredValue || 0,
      packageContents: createShipmentDto.packageContents,
      shippingCost,
      insuranceCost,
      totalCost,
      serviceLevel: createShipmentDto.serviceLevel || 'standard',
      signatureRequired: createShipmentDto.signatureRequired || false,
      insuranceEnabled: createShipmentDto.insuranceEnabled || false,
      notificationEnabled: createShipmentDto.notificationEnabled !== false,
      deliveryInstructions: createShipmentDto.deliveryInstructions,
      pickupInstructions: createShipmentDto.pickupInstructions,
      trackingEvents: [initialEvent],
      estimatedDelivery,
      returnAllowed: true,
    });

    const savedShipment = await this.shipmentsRepository.save(shipment);

    // TODO: Create shipping label via carrier API
    await this.createShippingLabel(savedShipment);

    // TODO: Send notification to customer
    if (savedShipment.notificationEnabled) {
      await this.sendShipmentNotification(savedShipment, 'created');
    }

    return savedShipment;
  }

  /**
   * Find all shipments with filters
   */
  async findAll(filters?: {
    status?: ShipmentStatus;
    carrier?: ShippingCarrier;
    customerId?: string;
    orderId?: string;
    search?: string;
  }): Promise<{ shipments: Shipment[]; total: number }> {
    const queryBuilder = this.shipmentsRepository.createQueryBuilder('shipment');

    if (filters?.status) {
      queryBuilder.andWhere('shipment.status = :status', { status: filters.status });
    }

    if (filters?.carrier) {
      queryBuilder.andWhere('shipment.carrier = :carrier', { carrier: filters.carrier });
    }

    if (filters?.customerId) {
      queryBuilder.andWhere('shipment.customerId = :customerId', { customerId: filters.customerId });
    }

    if (filters?.orderId) {
      queryBuilder.andWhere('shipment.orderId = :orderId', { orderId: filters.orderId });
    }

    if (filters?.search) {
      queryBuilder.andWhere(
        '(shipment.trackingNumber LIKE :search OR shipment.carrierTrackingNumber LIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    queryBuilder.orderBy('shipment.createdAt', 'DESC');

    const [shipments, total] = await queryBuilder.getManyAndCount();

    return { shipments, total };
  }

  /**
   * Find one shipment by ID
   */
  async findOne(id: string): Promise<Shipment> {
    const shipment = await this.shipmentsRepository.findOne({ where: { id } });
    
    if (!shipment) {
      throw new NotFoundException(`Shipment with ID ${id} not found`);
    }

    return shipment;
  }

  /**
   * Track shipment by tracking number
   */
  async track(trackingNumber: string): Promise<Shipment> {
    const shipment = await this.shipmentsRepository.findOne({ where: { trackingNumber } });
    
    if (!shipment) {
      throw new NotFoundException(`Shipment with tracking number ${trackingNumber} not found`);
    }

    // TODO: Fetch real-time updates from carrier API
    await this.syncWithCarrier(shipment);

    return shipment;
  }

  /**
   * Update shipment status
   */
  async updateStatus(id: string, updateStatusDto: UpdateShipmentStatusDto): Promise<Shipment> {
    const shipment = await this.findOne(id);

    const trackingEvent = {
      id: uuidv4(),
      status: this.getStatusLabel(updateStatusDto.status),
      location: updateStatusDto.location || shipment.destination.city,
      description: updateStatusDto.description || this.getDefaultStatusDescription(updateStatusDto.status),
      timestamp: new Date(),
      metadata: updateStatusDto.metadata,
    };

    shipment.status = updateStatusDto.status;
    shipment.trackingEvents = [...shipment.trackingEvents, trackingEvent];

    // Set actual delivery date if delivered
    if (updateStatusDto.status === ShipmentStatus.DELIVERED) {
      shipment.actualDelivery = new Date();
    }

    const updatedShipment = await this.shipmentsRepository.save(shipment);

    // Send notification
    if (updatedShipment.notificationEnabled) {
      await this.sendShipmentNotification(updatedShipment, 'status_update');
    }

    return updatedShipment;
  }

  /**
   * Calculate shipping rates from multiple carriers
   */
  async calculateRates(calculateRateDto: CalculateRateDto): Promise<RateQuote[]> {
    const carriers = calculateRateDto.carriers || Object.values(ShippingCarrier);
    const rates: RateQuote[] = [];

    for (const carrier of carriers) {
      // TODO: Integrate with real carrier APIs
      const quote = await this.getCarrierRate(carrier, calculateRateDto);
      rates.push(quote);
    }

    // Sort by cost (cheapest first)
    return rates.sort((a, b) => a.cost - b.cost);
  }

  /**
   * Generate shipping label
   */
  async generateLabel(id: string, format: 'pdf' | 'png' | 'zpl' = 'pdf'): Promise<string> {
    const shipment = await this.findOne(id);

    // TODO: Generate label via carrier API
    const labelUrl = await this.createShippingLabel(shipment, format);

    shipment.labelUrl = labelUrl;
    shipment.labelFormat = format;
    await this.shipmentsRepository.save(shipment);

    return labelUrl;
  }

  /**
   * Handle webhook from carrier
   */
  async handleCarrierWebhook(carrier: ShippingCarrier, payload: any): Promise<void> {
    // TODO: Parse carrier-specific webhook payload
    const { trackingNumber, status, location, timestamp } = this.parseWebhookPayload(carrier, payload);

    const shipment = await this.shipmentsRepository.findOne({ where: { carrierTrackingNumber: trackingNumber } });
    
    if (!shipment) {
      console.warn(`Shipment not found for carrier tracking number: ${trackingNumber}`);
      return;
    }

    // Map carrier status to our status
    const mappedStatus = this.mapCarrierStatus(carrier, status);

    await this.updateStatus(shipment.id, {
      status: mappedStatus,
      location,
      description: `Update from ${carrier}`,
      metadata: { source: 'webhook', originalStatus: status },
    });

    shipment.lastWebhookAt = new Date();
    await this.shipmentsRepository.save(shipment);
  }

  /**
   * Get shipment statistics
   */
  async getStatistics(customerId?: string): Promise<{
    totalShipments: number;
    inTransit: number;
    deliveredToday: number;
    pendingPickup: number;
    failed: number;
    onTimeDelivery: number;
  }> {
    const queryBuilder = this.shipmentsRepository.createQueryBuilder('shipment');

    if (customerId) {
      queryBuilder.where('shipment.customerId = :customerId', { customerId });
    }

    const totalShipments = await queryBuilder.getCount();

    const inTransit = await queryBuilder
      .clone()
      .andWhere('shipment.status IN (:...statuses)', { 
        statuses: [ShipmentStatus.IN_TRANSIT, ShipmentStatus.OUT_FOR_DELIVERY] 
      })
      .getCount();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deliveredToday = await queryBuilder
      .clone()
      .andWhere('shipment.status = :status', { status: ShipmentStatus.DELIVERED })
      .andWhere('shipment.actualDelivery >= :today', { today })
      .getCount();

    const pendingPickup = await queryBuilder
      .clone()
      .andWhere('shipment.status = :status', { status: ShipmentStatus.PENDING })
      .getCount();

    const failed = await queryBuilder
      .clone()
      .andWhere('shipment.status IN (:...statuses)', { 
        statuses: [ShipmentStatus.FAILED, ShipmentStatus.RETURNED] 
      })
      .getCount();

    // Calculate on-time delivery rate
    const deliveredShipments = await queryBuilder
      .clone()
      .andWhere('shipment.status = :status', { status: ShipmentStatus.DELIVERED })
      .getMany();

    const onTimeCount = deliveredShipments.filter(
      s => s.actualDelivery && s.estimatedDelivery && s.actualDelivery <= s.estimatedDelivery
    ).length;

    const onTimeDelivery = deliveredShipments.length > 0 
      ? Math.round((onTimeCount / deliveredShipments.length) * 100) 
      : 0;

    return {
      totalShipments,
      inTransit,
      deliveredToday,
      pendingPickup,
      failed,
      onTimeDelivery,
    };
  }

  /**
   * Private helper methods
   */

  private generateTrackingNumber(): string {
    const prefix = 'AFM';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}${timestamp}${random}`;
  }

  private async calculateShippingCost(
    carrier: ShippingCarrier,
    origin: any,
    destination: any,
    weight: number,
    serviceLevel: string
  ): Promise<number> {
    // Base rates per carrier (in GHS)
    const baseRates: Record<string, number> = {
      [ShippingCarrier.DHL_GHANA]: 25,
      [ShippingCarrier.FEDEX]: 30,
      [ShippingCarrier.UPS]: 28,
      [ShippingCarrier.GHANA_POST]: 15,
      [ShippingCarrier.SPEEDAF]: 20,
      [ShippingCarrier.CUSTOM]: 10,
    };

    const baseRate = baseRates[carrier] || 20;

    // Weight multiplier (per kg)
    const weightCost = weight * 5;

    // Service level multiplier
    const serviceLevelMultipliers: Record<string, number> = {
      economy: 0.8,
      standard: 1.0,
      express: 1.5,
      same_day: 2.5,
    };
    const levelMultiplier = serviceLevelMultipliers[serviceLevel] || 1.0;

    // Distance factor (simplified - in real world, calculate actual distance)
    const distanceFactor = origin.city !== destination.city ? 1.3 : 1.0;

    const totalCost = (baseRate + weightCost) * levelMultiplier * distanceFactor;

    return Math.round(totalCost * 100) / 100;
  }

  private calculateInsuranceCost(declaredValue: number): number {
    // Insurance is typically 1-2% of declared value
    return Math.round(declaredValue * 0.015 * 100) / 100;
  }

  private calculateEstimatedDelivery(carrier: ShippingCarrier, serviceLevel: string): Date {
    const deliveryDays: Record<string, number> = {
      economy: 7,
      standard: 3,
      express: 1,
      same_day: 0,
    };

    const days = deliveryDays[serviceLevel] || 3;
    const estimatedDate = new Date();
    estimatedDate.setDate(estimatedDate.getDate() + days);
    
    return estimatedDate;
  }

  private async createShippingLabel(shipment: Shipment, format: 'pdf' | 'png' | 'zpl' = 'pdf'): Promise<string> {
    // TODO: Integrate with carrier APIs to generate real labels
    // For now, return a placeholder URL
    return `https://storage.afrimall.com/labels/${shipment.trackingNumber}.${format}`;
  }

  private async sendShipmentNotification(shipment: Shipment, type: 'created' | 'status_update'): Promise<void> {
    // TODO: Implement SMS/Email notifications
    console.log(`Sending ${type} notification for shipment ${shipment.trackingNumber}`);
  }

  private async syncWithCarrier(shipment: Shipment): Promise<void> {
    // TODO: Call carrier tracking API to get latest updates
    console.log(`Syncing with ${shipment.carrier} for tracking ${shipment.trackingNumber}`);
  }

  private async getCarrierRate(carrier: ShippingCarrier, rateDto: CalculateRateDto): Promise<RateQuote> {
    // TODO: Integrate with real carrier rate APIs
    const cost = await this.calculateShippingCost(
      carrier,
      rateDto.origin,
      rateDto.destination,
      rateDto.weight,
      'standard'
    );

    const estimatedDays = carrier === ShippingCarrier.GHANA_POST ? 5 : 
                         carrier === ShippingCarrier.DHL_GHANA ? 2 : 3;

    return {
      carrier,
      serviceLevel: 'standard',
      cost,
      estimatedDays,
      currency: 'GHS',
      features: this.getCarrierFeatures(carrier),
    };
  }

  private getCarrierFeatures(carrier: ShippingCarrier): string[] {
    const features: Record<string, string[]> = {
      [ShippingCarrier.DHL_GHANA]: ['Real-time tracking', 'Insurance available', 'Signature required'],
      [ShippingCarrier.FEDEX]: ['Express delivery', 'Global network', 'Premium packaging'],
      [ShippingCarrier.UPS]: ['Reliable delivery', 'Tracking updates', 'Insurance included'],
      [ShippingCarrier.GHANA_POST]: ['Affordable rates', 'Local coverage', 'Standard delivery'],
      [ShippingCarrier.SPEEDAF]: ['Fast delivery', 'SMS notifications', 'Local courier'],
    };

    return features[carrier] || ['Standard shipping'];
  }

  private getStatusLabel(status: ShipmentStatus): string {
    const labels: Record<ShipmentStatus, string> = {
      [ShipmentStatus.PENDING]: 'Shipment Created',
      [ShipmentStatus.LABEL_CREATED]: 'Label Generated',
      [ShipmentStatus.PICKED_UP]: 'Picked Up',
      [ShipmentStatus.IN_TRANSIT]: 'In Transit',
      [ShipmentStatus.OUT_FOR_DELIVERY]: 'Out for Delivery',
      [ShipmentStatus.DELIVERED]: 'Delivered',
      [ShipmentStatus.FAILED]: 'Delivery Failed',
      [ShipmentStatus.RETURNED]: 'Returned to Sender',
      [ShipmentStatus.CANCELLED]: 'Cancelled',
    };

    return labels[status] || status;
  }

  private getDefaultStatusDescription(status: ShipmentStatus): string {
    const descriptions: Record<ShipmentStatus, string> = {
      [ShipmentStatus.PENDING]: 'Shipment has been created and is awaiting pickup',
      [ShipmentStatus.LABEL_CREATED]: 'Shipping label has been generated',
      [ShipmentStatus.PICKED_UP]: 'Package has been picked up by carrier',
      [ShipmentStatus.IN_TRANSIT]: 'Package is in transit to destination',
      [ShipmentStatus.OUT_FOR_DELIVERY]: 'Package is out for delivery today',
      [ShipmentStatus.DELIVERED]: 'Package has been successfully delivered',
      [ShipmentStatus.FAILED]: 'Delivery attempt failed',
      [ShipmentStatus.RETURNED]: 'Package is being returned to sender',
      [ShipmentStatus.CANCELLED]: 'Shipment has been cancelled',
    };

    return descriptions[status] || 'Status updated';
  }

  private parseWebhookPayload(carrier: ShippingCarrier, payload: any): any {
    // TODO: Implement carrier-specific webhook parsing
    return {
      trackingNumber: payload.tracking_number || payload.trackingNumber,
      status: payload.status,
      location: payload.location || payload.currentLocation,
      timestamp: payload.timestamp || new Date(),
    };
  }

  private mapCarrierStatus(carrier: ShippingCarrier, carrierStatus: string): ShipmentStatus {
    // TODO: Map carrier-specific statuses to our unified statuses
    const statusMap: Record<string, ShipmentStatus> = {
      created: ShipmentStatus.PENDING,
      picked_up: ShipmentStatus.PICKED_UP,
      in_transit: ShipmentStatus.IN_TRANSIT,
      out_for_delivery: ShipmentStatus.OUT_FOR_DELIVERY,
      delivered: ShipmentStatus.DELIVERED,
      failed: ShipmentStatus.FAILED,
      returned: ShipmentStatus.RETURNED,
    };

    return statusMap[carrierStatus.toLowerCase()] || ShipmentStatus.IN_TRANSIT;
  }
}
