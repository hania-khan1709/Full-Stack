import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { Public } from '../common/decorators/public.decorator';

@Public()
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart() {
    return this.cartService.getCart();
  }

  @Post()
  addItem(@Body() dto: AddCartItemDto) {
    return this.cartService.addItem(dto.productId, dto.quantity ?? 1);
  }

  @Patch(':productId')
  updateItem(
    @Param('productId', ParseUUIDPipe) productId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(productId, dto.quantity);
  }

  @Delete(':productId')
  removeItem(@Param('productId', ParseUUIDPipe) productId: string) {
    return this.cartService.removeItem(productId);
  }

  @Delete()
  clearCart() {
    return this.cartService.clearCart();
  }
}
