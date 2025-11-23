import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InventoryService, ReserveStockDto, StockAdjustmentDto } from './inventory.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../entities/user.entity';

@ApiTags('inventory')
@Controller({ path: 'inventory', version: '1' })
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @ApiOperation({ summary: 'Get all inventory items' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @ApiBearerAuth()
  async getInventory() {
    return this.inventoryService.getInventoryList();
  }

  @Get('sku/:sku')
  @ApiOperation({ summary: 'Check stock availability for a SKU' })
  async checkStock(@Param('sku') sku: string) {
    return this.inventoryService.checkStock(sku);
  }

  @Post('reserve')
  @ApiOperation({ summary: 'Reserve stock for an order' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async reserveStock(@Body() reserveDto: ReserveStockDto) {
    return this.inventoryService.reserveStock(reserveDto);
  }

  @Post('release')
  @ApiOperation({ summary: 'Release a stock reservation' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  async releaseStock(@Body() body: { reservationId: string }) {
    return this.inventoryService.releaseStock(body.reservationId);
  }

  @Post('commit')
  @ApiOperation({ summary: 'Commit a stock reservation (complete purchase)' })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async commitStock(@Body() body: { reservationId: string }) {
    return this.inventoryService.commitStock(body.reservationId);
  }

  @Post('adjust')
  @ApiOperation({ summary: 'Adjust stock levels manually' })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.SUPPLIER)
  @ApiBearerAuth()
  async adjustStock(@Body() adjustmentDto: StockAdjustmentDto) {
    return this.inventoryService.adjustStock(adjustmentDto);
  }

  @Get('health')
  @ApiOperation({ summary: 'Check inventory service health' })
  async healthCheck() {
    const isHealthy = await this.inventoryService.checkServiceHealth();
    return {
      service: 'inventory',
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
    };
  }
}
