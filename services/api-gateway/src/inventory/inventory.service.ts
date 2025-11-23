import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface InventoryItem {
  id: string;
  sku: string;
  productId: string;
  warehouseId: string;
  locationId: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
}

export interface ReserveStockDto {
  sku: string;
  quantity: number;
  orderId?: string;
}

export interface StockAdjustmentDto {
  sku: string;
  quantity: number;
  reason: string;
  reference?: string;
}

@Injectable()
export class InventoryService {
  private readonly logger = new Logger(InventoryService.name);
  private readonly inventoryServiceUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.inventoryServiceUrl = this.configService.get<string>('INVENTORY_SERVICE_URL') || 'http://localhost:8001';
    this.logger.log(`Inventory Service URL: ${this.inventoryServiceUrl}`);
  }

  async checkStock(sku: string): Promise<InventoryItem> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<InventoryItem>(`${this.inventoryServiceUrl}/api/v1/inventory/sku/${sku}`)
      );
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to check stock for SKU ${sku}:`, error.message);
      throw error;
    }
  }

  async reserveStock(reserveDto: ReserveStockDto): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.inventoryServiceUrl}/api/v1/inventory/reserve`, reserveDto)
      );
      this.logger.log(`Reserved ${reserveDto.quantity} units of SKU ${reserveDto.sku}`);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to reserve stock for SKU ${reserveDto.sku}:`, error.message);
      throw error;
    }
  }

  async releaseStock(reservationId: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.inventoryServiceUrl}/api/v1/inventory/release`, { reservationId })
      );
      this.logger.log(`Released reservation ${reservationId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to release reservation ${reservationId}:`, error.message);
      throw error;
    }
  }

  async commitStock(reservationId: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.inventoryServiceUrl}/api/v1/inventory/commit`, { reservationId })
      );
      this.logger.log(`Committed reservation ${reservationId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to commit reservation ${reservationId}:`, error.message);
      throw error;
    }
  }

  async adjustStock(adjustmentDto: StockAdjustmentDto): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.inventoryServiceUrl}/api/v1/inventory/adjust`, adjustmentDto)
      );
      this.logger.log(`Adjusted stock for SKU ${adjustmentDto.sku} by ${adjustmentDto.quantity}`);
      return response.data;
    } catch (error) {
      this.logger.error(`Failed to adjust stock for SKU ${adjustmentDto.sku}:`, error.message);
      throw error;
    }
  }

  async getInventoryList(): Promise<InventoryItem[]> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<InventoryItem[]>(`${this.inventoryServiceUrl}/api/v1/inventory`)
      );
      return response.data;
    } catch (error) {
      this.logger.error('Failed to get inventory list:', error.message);
      throw error;
    }
  }

  async checkServiceHealth(): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.inventoryServiceUrl}/health`)
      );
      return response.status === 200;
    } catch (error) {
      this.logger.error('Inventory service health check failed:', error.message);
      return false;
    }
  }
}
