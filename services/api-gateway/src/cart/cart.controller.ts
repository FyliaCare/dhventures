import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../entities/user.entity';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('cart')
@ApiBearerAuth()
@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user cart' })
  async getCart(@CurrentUser() user: User) {
    return this.cartService.getCart(user.id);
  }

  @Post('items')
  @ApiOperation({ summary: 'Add item to cart' })
  async addItem(@CurrentUser() user: User, @Body() itemDto: any) {
    return this.cartService.addItem(user.id, itemDto);
  }

  @Put('items/:productId')
  async updateItem(
    @CurrentUser() user: User,
    @Param('productId') productId: string,
    @Body('quantity') quantity: number,
    @Body('variantId') variantId?: string,
  ) {
    return this.cartService.updateItem(user.id, productId, variantId, { quantity });
  }

  @Delete('items/:productId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeItem(
    @CurrentUser() user: User,
    @Param('productId') productId: string,
    @Body('variantId') variantId?: string,
  ) {
    await this.cartService.removeItem(user.id, productId, variantId);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async clearCart(@CurrentUser() user: User) {
    await this.cartService.clearCart(user.id);
  }

  @Get('validate')
  async validateCart(@CurrentUser() user: User) {
    return this.cartService.validateCart(user.id);
  }

  @Get('count')
  async getItemCount(@CurrentUser() user: User) {
    return { count: await this.cartService.getItemCount(user.id) };
  }

  @Post('merge')
  async mergeCarts(
    @CurrentUser() user: User,
    @Body('guestCart') guestCart: any,
  ) {
    return this.cartService.mergeCarts(user.id, guestCart);
  }
}
