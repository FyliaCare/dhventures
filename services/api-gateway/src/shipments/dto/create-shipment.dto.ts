import { IsString, IsNotEmpty, IsNumber, IsOptional, IsEnum, IsBoolean, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ShippingCarrier } from '../../entities/shipment.entity';

class AddressDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  state: string;

  @IsString()
  @IsOptional()
  postalCode?: string;

  @IsString()
  @IsNotEmpty()
  country: string;
}

class DimensionsDto {
  @IsNumber()
  length: number;

  @IsNumber()
  width: number;

  @IsNumber()
  height: number;
}

export class CreateShipmentDto {
  @IsString()
  @IsNotEmpty()
  orderId: string;

  @IsEnum(ShippingCarrier)
  @IsNotEmpty()
  carrier: ShippingCarrier;

  @IsObject()
  @ValidateNested()
  @Type(() => AddressDto)
  origin: AddressDto;

  @IsObject()
  @ValidateNested()
  @Type(() => AddressDto)
  destination: AddressDto;

  @IsNumber()
  @IsNotEmpty()
  weight: number;

  @IsObject()
  @ValidateNested()
  @Type(() => DimensionsDto)
  @IsOptional()
  dimensions?: DimensionsDto;

  @IsNumber()
  @IsOptional()
  declaredValue?: number;

  @IsString()
  @IsOptional()
  packageContents?: string;

  @IsString()
  @IsOptional()
  serviceLevel?: 'standard' | 'express' | 'same_day' | 'economy';

  @IsBoolean()
  @IsOptional()
  signatureRequired?: boolean;

  @IsBoolean()
  @IsOptional()
  insuranceEnabled?: boolean;

  @IsBoolean()
  @IsOptional()
  notificationEnabled?: boolean;

  @IsString()
  @IsOptional()
  deliveryInstructions?: string;

  @IsString()
  @IsOptional()
  pickupInstructions?: string;
}
