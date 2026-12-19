import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartService } from '../cart/cart.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepo: Repository<Order>,
    private readonly cartService: CartService,
  ) {}

  async create(dto: CreateOrderDto, userId?: string) {
    const cart = await this.cartService.getCart();
    if (!cart.items.length) {
      throw new BadRequestException('Your cart is empty.');
    }

    const digits = dto.cardNumber.replace(/\D/g, '');
    const cardLast4 = (digits.slice(-4) || '0000').padStart(4, '0');

    const order = this.ordersRepo.create({
      userId: userId ?? null,
      fullName: dto.fullName.trim(),
      shippingAddress: dto.shippingAddress.trim(),
      cardLast4,
      subtotal: cart.subtotal,
      status: 'PAID',
      items: cart.items.map((item) => {
        const orderItem = new OrderItem();
        orderItem.productId = item.productId;
        orderItem.name = item.name;
        orderItem.unitPrice = item.price;
        orderItem.quantity = item.quantity;
        orderItem.lineTotal = item.lineTotal;
        return orderItem;
      }),
    });

    const saved = await this.ordersRepo.save(order);
    await this.cartService.clearCart();

    return {
      message: 'Order placed successfully!',
      order: saved,
    };
  }

  findAll(): Promise<Order[]> {
    return this.ordersRepo.find({
      relations: ['items'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.ordersRepo.findOne({
      where: { id },
      relations: ['items'],
    });
    if (!order) {
      throw new NotFoundException(`Order ${id} not found.`);
    }
    return order;
  }
}
