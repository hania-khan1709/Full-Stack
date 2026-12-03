import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './products/entities/product.entity';
import { Review } from './reviews/entities/review.entity';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
    @InjectRepository(Review)
    private readonly reviewsRepo: Repository<Review>,
  ) {}

  async onModuleInit() {
    try {
      const productCount = await this.productsRepo.count();
      if (productCount === 0) {
        await this.productsRepo.save([
          {
            name: 'Studio Wireless Headphones',
            description:
              'Premium over-ear wireless headphones with deep bass and 30-hour battery life.',
            price: 149.0,
            category: 'Tech',
            imageUrl:
              'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
            sellerName: 'Hania',
          },
          {
            name: 'Minimalist Smart Watch',
            description:
              'Sleek everyday smartwatch with fitness tracking and crisp OLED display.',
            price: 199.0,
            category: 'Wearables',
            imageUrl:
              'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
            sellerName: 'Anna',
          },
          {
            name: 'Crimson Speed Sneakers',
            description:
              'Lightweight breathable running sneakers built for comfort and style.',
            price: 89.0,
            category: 'Footwear',
            imageUrl:
              'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
            sellerName: 'Adina',
          },
          {
            name: 'Leather Messenger Bag',
            description:
              'Handcrafted genuine leather messenger bag with padded laptop compartment.',
            price: 120.0,
            category: 'Accessories',
            imageUrl:
              'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
            sellerName: 'Raffay',
          },
        ]);
        this.logger.log('Seeded 4 initial CartHub products.');
      }

      const reviewCount = await this.reviewsRepo.count();
      if (reviewCount === 0) {
        await this.reviewsRepo.save([
          {
            authorName: 'Hamza',
            rating: 5,
            comment:
              'The quality of the headphones exceeds expectations. Prompt shipping and neat packaging.',
          },
          {
            authorName: 'Hania',
            rating: 5,
            comment:
              "Super easy checkout experience. Adina's listed sneakers arrived in two days!",
          },
          {
            authorName: 'Raffay',
            rating: 4.5,
            comment:
              'Clean layout and great selection of quality accessories. Loved buying here.',
          },
        ]);
        this.logger.log('Seeded 3 initial CartHub reviews.');
      }
    } catch {
      this.logger.warn(
        'Tables not found yet. Run "npm.cmd run db:migrate" and "npm.cmd run db:seed".',
      );
    }
  }
}
