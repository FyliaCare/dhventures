import { IsEnum, IsOptional } from 'class-validator';
import { PromotionStatus } from '../../entities/promotion.entity';

export class UpdatePromotionStatusDto {
  @IsEnum(PromotionStatus)
  status: PromotionStatus;
}
