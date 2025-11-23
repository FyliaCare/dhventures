import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class ApplyCouponDto {
  @IsString()
  @IsNotEmpty()
  couponCode: string;

  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsNumber()
  @IsNotEmpty()
  cartTotal: number;

  @IsString()
  @IsOptional()
  orderId?: string;
}
