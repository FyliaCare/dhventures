import { IsEnum, IsNumber, IsObject, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ShippingCarrier } from '../../entities/shipment.entity';

class LocationDto {
  city: string;
  state: string;
  postalCode?: string;
  country: string;
}

class PackageDimensionsDto {
  length: number;
  width: number;
  height: number;
}

export class CalculateRateDto {
  @IsEnum(ShippingCarrier, { each: true })
  @IsOptional()
  carriers?: ShippingCarrier[];

  @IsObject()
  @ValidateNested()
  @Type(() => LocationDto)
  origin: LocationDto;

  @IsObject()
  @ValidateNested()
  @Type(() => LocationDto)
  destination: LocationDto;

  @IsNumber()
  weight: number;

  @IsObject()
  @ValidateNested()
  @Type(() => PackageDimensionsDto)
  @IsOptional()
  dimensions?: PackageDimensionsDto;

  @IsNumber()
  @IsOptional()
  declaredValue?: number;
}
