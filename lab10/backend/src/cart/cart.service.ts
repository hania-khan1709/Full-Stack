import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cart-item.entity';
import { Product } from '../products/entities/product.entity';

export interface CartSummary {
  items: {
    id: string;
    productId: string;
    name: string;
    price: number;
    imageUrl: string;
    category: string;
    sellerName: string;
    quantity: number;
    lineTotal: number;
  }[];
  subtotal: number;
  itemCount: number;
}

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartRepo: Repository<CartItem>,
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
  ) {}

  async getCart(): Promise<CartSummary> {
    const entries = await this.cartRepo.find({
      relations: ['product'],
      order: { createdAt: 'ASC' },
    });

    let subtotal = 0;
    let itemCount = 0;
    const items = [];

    for (const entry of entries) {
      if (!entry.product) continue;
      const lineTotal = Number((entry.product.price * entry.quantity).toFixed(2));
      subtotal += lineTotal;
      itemCount += entry.quantity;
      items.push({
        id: entry.id,
        productId: entry.product.id,
        name: entry.product.name,
        price: entry.product.price,
        imageUrl: entry.product.imageUrl,
        category: entry.product.category,
        sellerName: entry.product.sellerName,
        quantity: entry.quantity,
        lineTotal,
      });
    }

    return {
      items,
      subtotal: Number(subtotal.toFixed(2)),
      itemCount,
    };
  }

  async addItem(productId: string, quantity = 1): Promise<CartSummary> {
    const product = await this.productsRepo.findOne({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException('Product not found.');
    }

    const existing = await this.cartRepo.findOne({ where: { productId } });
    if (existing) {
      existing.quantity += quantity;
      await this.cartRepo.save(existing);
    } else {
      const created = this.cartRepo.create({ productId, quantity });
      await this.cartRepo.save(created);
    }

    return this.getCart();
  }

  async updateItem(productId: string, quantity: number): Promise<CartSummary> {
    const existing = await this.cartRepo.findOne({ where: { productId } });
    if (!existing) {
      throw new NotFoundException('Cart item not found.');
    }

    if (quantity <= 0) {
      await this.cartRepo.remove(existing);
    } else {
      existing.quantity = quantity;
      await this.cartRepo.save(existing);
    }

    return this.getCart();
  }

  async removeItem(productId: string): Promise<CartSummary> {
    await this.cartRepo.delete({ productId });
    return this.getCart();
  }

  async clearCart(): Promise<CartSummary> {
    await this.cartRepo.clear();
    return this.getCart();
  }
}
