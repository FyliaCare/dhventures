import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('orders')
@ApiBearerAuth()
@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new order' })
  async create(@CurrentUser() user: User, @Body() createDto: any) {
    // Add userId to the DTO
    return this.ordersService.create({ ...createDto, userId: user.id });
  }

  @Get()
  @Roles('admin')
  async findAll(
    @Query('page') page?: string | number,
    @Query('limit') limit?: string | number,
    @Query('status') status?: string,
    @Query('paymentStatus') paymentStatus?: string,
    @Query('fulfillmentStatus') fulfillmentStatus?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const filters: any = {
      status,
      paymentStatus,
      fulfillmentStatus,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    };

    const pageNum = page ? Number(page) : 1;
    const limitNum = limit ? Number(limit) : 50;

    return this.ordersService.findAll(pageNum, limitNum, filters);
  }

  @Get('my-orders')
  async getMyOrders(
    @CurrentUser() user: User,
    @Query('page') page?: string | number,
    @Query('limit') limit?: string | number,
  ) {
    const pageNum = page ? Number(page) : 1;
    const limitNum = limit ? Number(limit) : 20;
    return this.ordersService.findUserOrders(user.id, pageNum, limitNum);
  }

  @Get('statistics')
  @Roles('admin')
  async getStatistics(
    @Query('userId') userId?: string,
  ) {
    return this.ordersService.getStatistics(userId);
  }

  @Get('number/:orderNumber')
  async findByOrderNumber(@Param('orderNumber') orderNumber: string) {
    return this.ordersService.findByOrderNumber(orderNumber);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    const order = await this.ordersService.findById(id);
    
    // Users can only view their own orders
    if (order.userId !== user.id && !user.roles.includes('ADMIN' as any)) {
      throw new Error('Unauthorized');
    }

    return order;
  }

  @Put(':id/status')
  @Roles('admin')
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('notes') notes?: string,
  ) {
    return this.ordersService.updateStatus(id, { 
      status: status as any,
      notes 
    });
  }

  @Put(':id/fulfillment')
  @Roles('admin')
  async updateFulfillmentStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.ordersService.updateFulfillmentStatus(id, status as any);
  }

  @Post(':id/tracking')
  @Roles('admin')
  async addTracking(
    @Param('id') id: string,
    @Body('trackingNumber') trackingNumber: string,
  ) {
    return this.ordersService.addTracking(id, trackingNumber);
  }

  @Post(':id/cancel')
  async cancel(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Body('reason') reason?: string,
  ) {
    const order = await this.ordersService.findById(id);
    
    // Users can only cancel their own orders
    if (order.userId !== user.id && !user.roles.includes('ADMIN' as any)) {
      throw new Error('Unauthorized');
    }

    return this.ordersService.cancel(id, reason);
  }
}
