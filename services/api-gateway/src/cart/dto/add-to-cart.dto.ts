import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class AddToCartDto {
  @ApiProperty({
    description: 'Product ID',
    example: 'prod-123',
  })
  @IsString()
  productId: string;

  @ApiProperty({
    description: 'Quantity to add',
    example: 1,
  })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiPropertyOptional({
    description: 'Product variant ID',
    example: 'var-456',
  })
  @IsOptional()
  @IsString()
  variantId?: string;
}
