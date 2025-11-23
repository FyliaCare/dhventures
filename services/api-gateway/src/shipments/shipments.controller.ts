import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ShipmentsService } from './shipments.service';
import { CreateShipmentDto } from './dto/create-shipment.dto';
import { UpdateShipmentStatusDto } from './dto/update-shipment-status.dto';
import { CalculateRateDto } from './dto/calculate-rate.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ShipmentStatus, ShippingCarrier } from '../entities/shipment.entity';

@Controller('shipments')
@UseGuards(JwtAuthGuard)
export class ShipmentsController {
  constructor(private readonly shipmentsService: ShipmentsService) {}

  /**
   * Create a new shipment
   * POST /shipments
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createShipmentDto: CreateShipmentDto, @Request() req: any) {
    const customerId = req.user.userId;
    return this.shipmentsService.create(createShipmentDto, customerId);
  }

  /**
   * Get all shipments with optional filters
   * GET /shipments?status=in_transit&carrier=DHL&search=TRK123
   */
  @Get()
  async findAll(
    @Query('status') status?: ShipmentStatus,
    @Query('carrier') carrier?: ShippingCarrier,
    @Query('customerId') customerId?: string,
    @Query('orderId') orderId?: string,
    @Query('search') search?: string,
    @Request() req?: any,
  ) {
    // Admin can see all shipments, regular users only see their own
    const filters = {
      status,
      carrier,
      customerId: req.user.role === 'ADMIN' ? customerId : req.user.userId,
      orderId,
      search,
    };

    return this.shipmentsService.findAll(filters);
  }

  /**
   * Get shipment by ID
   * GET /shipments/:id
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.shipmentsService.findOne(id);
  }

  /**
   * Track shipment by tracking number
   * GET /shipments/track/:trackingNumber
   */
  @Get('track/:trackingNumber')
  async track(@Param('trackingNumber') trackingNumber: string) {
    return this.shipmentsService.track(trackingNumber);
  }

  /**
   * Update shipment status
   * PUT /shipments/:id/status
   */
  @Put(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() updateStatusDto: UpdateShipmentStatusDto,
  ) {
    return this.shipmentsService.updateStatus(id, updateStatusDto);
  }

  /**
   * Calculate shipping rates
   * POST /shipments/calculate-rates
   */
  @Post('calculate-rates')
  @HttpCode(HttpStatus.OK)
  async calculateRates(@Body() calculateRateDto: CalculateRateDto) {
    return this.shipmentsService.calculateRates(calculateRateDto);
  }

  /**
   * Generate shipping label
   * POST /shipments/:id/label
   */
  @Post(':id/label')
  @HttpCode(HttpStatus.OK)
  async generateLabel(
    @Param('id') id: string,
    @Query('format') format: 'pdf' | 'png' | 'zpl' = 'pdf',
  ) {
    const labelUrl = await this.shipmentsService.generateLabel(id, format);
    return { labelUrl };
  }

  /**
   * Get shipment statistics
   * GET /shipments/stats/summary
   */
  @Get('stats/summary')
  async getStatistics(@Request() req: any) {
    const customerId = req.user.role === 'ADMIN' ? undefined : req.user.userId;
    return this.shipmentsService.getStatistics(customerId);
  }

  /**
   * Webhook endpoint for carrier updates
   * POST /shipments/webhooks/:carrier
   */
  @Post('webhooks/:carrier')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Param('carrier') carrier: ShippingCarrier,
    @Body() payload: any,
  ) {
    await this.shipmentsService.handleCarrierWebhook(carrier, payload);
    return { success: true };
  }
}
