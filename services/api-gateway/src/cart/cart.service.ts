import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../entities/product.entity';
import { ProductVariant } from '../entities/product-variant.entity';

export interface CartItem {
  productId: string;
  variantId?: string;
  sku: string;
  name: string;
  image?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  attributes?: Record<string, any>;
}

export interface Cart {
  userId: string;
  items: CartItem[];
  subtotal: number;
  itemCount: number;
  updatedAt: Date;
}

export interface AddToCartDto {
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface UpdateCartItemDto {
  quantity: number;
}

@Injectable()
export class CartService {
  private readonly CART_TTL = 7 * 24 * 60 * 60; // 7 days in seconds

  constructor(
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(ProductVariant)
    private readonly variantRepository: Repository<ProductVariant>,
  ) {}

  /**
   * Get cart cache key
   */
  private getCartKey(userId: string): string {
    return `cart:${userId}`;
  }

  /**
   * Calculate cart totals
   */
  private calculateTotals(items: CartItem[]): {
    subtotal: number;
    itemCount: number;
  } {
    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    return {
      subtotal: Number(subtotal.toFixed(2)),
      itemCount,
    };
  }

  /**
   * Get user cart
   */
  async getCart(userId: string): Promise<Cart> {
    const cacheKey = this.getCartKey(userId);
    const cached = await this.cacheManager.get<Cart>(cacheKey);

    if (cached) {
      return cached;
    }

    // Return empty cart if not found
    return {
      userId,
      items: [],
      subtotal: 0,
      itemCount: 0,
      updatedAt: new Date(),
    };
  }

  /**
   * Add item to cart
   */
  async addItem(userId: string, addToCartDto: AddToCartDto): Promise<Cart> {
    // Verify product exists
    const product = await this.productRepository.findOne({
      where: { id: addToCartDto.productId },
      relations: ['variants'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    let sku = product.sku;
    let unitPrice = product.basePrice;
    let name = product.name;
    let variantName: string | undefined;
    let attributes: Record<string, any> | undefined;

    // If variant specified, verify it exists and get its data
    if (addToCartDto.variantId) {
      const variant = await this.variantRepository.findOne({
        where: { id: addToCartDto.variantId, productId: product.id },
      });

      if (!variant) {
        throw new NotFoundException('Product variant not found');
      }

      sku = variant.sku;
      unitPrice = variant.price;
      variantName = variant.name;
      attributes = variant.attributes;
    }

    // Get current cart
    const cart = await this.getCart(userId);

    // Check if item already in cart
    const existingItemIndex = cart.items.findIndex(
      (item) =>
        item.productId === addToCartDto.productId &&
        item.variantId === addToCartDto.variantId,
    );

    if (existingItemIndex >= 0) {
      // Update quantity
      cart.items[existingItemIndex].quantity += addToCartDto.quantity;
      cart.items[existingItemIndex].totalPrice =
        cart.items[existingItemIndex].quantity * unitPrice;
    } else {
      // Add new item
      const newItem: CartItem = {
        productId: addToCartDto.productId,
        variantId: addToCartDto.variantId,
        sku,
        name: variantName ? `${name} - ${variantName}` : name,
        image: product.images?.[0],
        quantity: addToCartDto.quantity,
        unitPrice,
        totalPrice: addToCartDto.quantity * unitPrice,
        attributes,
      };

      cart.items.push(newItem);
    }

    // Recalculate totals
    const totals = this.calculateTotals(cart.items);
    cart.subtotal = totals.subtotal;
    cart.itemCount = totals.itemCount;
    cart.updatedAt = new Date();

    // Save to cache
    const cacheKey = this.getCartKey(userId);
    await this.cacheManager.set(cacheKey, cart, this.CART_TTL);

    return cart;
  }

  /**
   * Update cart item quantity
   */
  async updateItem(
    userId: string,
    productId: string,
    variantId: string | undefined,
    updateDto: UpdateCartItemDto,
  ): Promise<Cart> {
    if (updateDto.quantity < 1) {
      throw new BadRequestException('Quantity must be at least 1');
    }

    const cart = await this.getCart(userId);

    const itemIndex = cart.items.findIndex(
      (item) => item.productId === productId && item.variantId === variantId,
    );

    if (itemIndex === -1) {
      throw new NotFoundException('Item not found in cart');
    }

    // Update quantity and total
    cart.items[itemIndex].quantity = updateDto.quantity;
    cart.items[itemIndex].totalPrice =
      cart.items[itemIndex].quantity * cart.items[itemIndex].unitPrice;

    // Recalculate totals
    const totals = this.calculateTotals(cart.items);
    cart.subtotal = totals.subtotal;
    cart.itemCount = totals.itemCount;
    cart.updatedAt = new Date();

    // Save to cache
    const cacheKey = this.getCartKey(userId);
    await this.cacheManager.set(cacheKey, cart, this.CART_TTL);

    return cart;
  }

  /**
   * Remove item from cart
   */
  async removeItem(
    userId: string,
    productId: string,
    variantId?: string,
  ): Promise<Cart> {
    const cart = await this.getCart(userId);

    const itemIndex = cart.items.findIndex(
      (item) => item.productId === productId && item.variantId === variantId,
    );

    if (itemIndex === -1) {
      throw new NotFoundException('Item not found in cart');
    }

    // Remove item
    cart.items.splice(itemIndex, 1);

    // Recalculate totals
    const totals = this.calculateTotals(cart.items);
    cart.subtotal = totals.subtotal;
    cart.itemCount = totals.itemCount;
    cart.updatedAt = new Date();

    // Save to cache
    const cacheKey = this.getCartKey(userId);
    await this.cacheManager.set(cacheKey, cart, this.CART_TTL);

    return cart;
  }

  /**
   * Clear cart
   */
  async clearCart(userId: string): Promise<void> {
    const cacheKey = this.getCartKey(userId);
    await this.cacheManager.del(cacheKey);
  }

  /**
   * Merge guest cart with user cart (after login)
   */
  async mergeCarts(userId: string, guestCart: Cart): Promise<Cart> {
    const userCart = await this.getCart(userId);

    // Merge items
    for (const guestItem of guestCart.items) {
      const existingItemIndex = userCart.items.findIndex(
        (item) =>
          item.productId === guestItem.productId &&
          item.variantId === guestItem.variantId,
      );

      if (existingItemIndex >= 0) {
        // Increase quantity
        userCart.items[existingItemIndex].quantity += guestItem.quantity;
        userCart.items[existingItemIndex].totalPrice =
          userCart.items[existingItemIndex].quantity *
          userCart.items[existingItemIndex].unitPrice;
      } else {
        // Add item
        userCart.items.push(guestItem);
      }
    }

    // Recalculate totals
    const totals = this.calculateTotals(userCart.items);
    userCart.subtotal = totals.subtotal;
    userCart.itemCount = totals.itemCount;
    userCart.updatedAt = new Date();

    // Save to cache
    const cacheKey = this.getCartKey(userId);
    await this.cacheManager.set(cacheKey, userCart, this.CART_TTL);

    return userCart;
  }

  /**
   * Validate cart items (check availability, prices)
   */
  async validateCart(userId: string): Promise<{
    isValid: boolean;
    errors: string[];
    warnings: string[];
  }> {
    const cart = await this.getCart(userId);
    const errors: string[] = [];
    const warnings: string[] = [];

    for (const item of cart.items) {
      // Verify product still exists
      const product = await this.productRepository.findOne({
        where: { id: item.productId },
      });

      if (!product) {
        errors.push(`Product ${item.name} is no longer available`);
        continue;
      }

      // Check variant if applicable
      if (item.variantId) {
        const variant = await this.variantRepository.findOne({
          where: { id: item.variantId },
        });

        if (!variant) {
          errors.push(`Variant of ${item.name} is no longer available`);
          continue;
        }

        // Check price changes
        if (variant.price !== item.unitPrice) {
          warnings.push(
            `Price of ${item.name} has changed from ${item.unitPrice} to ${variant.price}`,
          );
        }
      } else {
        // Check base price changes
        if (product.basePrice !== item.unitPrice) {
          warnings.push(
            `Price of ${item.name} has changed from ${item.unitPrice} to ${product.basePrice}`,
          );
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Get cart item count (for badge display)
   */
  async getItemCount(userId: string): Promise<number> {
    const cart = await this.getCart(userId);
    return cart.itemCount;
  }
}
