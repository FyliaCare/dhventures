import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsBoolean, IsNumber } from 'class-validator';

export class AddressDto {
  @ApiProperty({
    description: 'Full name for delivery',
    example: 'John Doe',
  })
  @IsString()
  fullName: string;

  @ApiProperty({
    description: 'Phone number for delivery',
    example: '+233501234567',
  })
  @IsString()
  phone: string;

  @ApiProperty({
    description: 'Street address line 1',
    example: '123 Main Street',
  })
  @IsString()
  addressLine1: string;

  @ApiPropertyOptional({
    description: 'Street address line 2 (apartment, suite, etc.)',
    example: 'Apt 4B',
  })
  @IsOptional()
  @IsString()
  addressLine2?: string;

  @ApiProperty({
    description: 'City',
    example: 'Accra',
  })
  @IsString()
  city: string;

  @ApiProperty({
    description: 'State or region',
    example: 'Greater Accra',
  })
  @IsString()
  state: string;

  @ApiPropertyOptional({
    description: 'Postal code',
    example: 'GA-123-4567',
  })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiProperty({
    description: 'Country code',
    example: 'GH',
  })
  @IsString()
  country: string;

  @ApiPropertyOptional({
    description: 'Whether this is the default address',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiPropertyOptional({
    description: 'Latitude for location',
    example: 5.6037,
  })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({
    description: 'Longitude for location',
    example: -0.1870,
  })
  @IsOptional()
  @IsNumber()
  longitude?: number;
}
