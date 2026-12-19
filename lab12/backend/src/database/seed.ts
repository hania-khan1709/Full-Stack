import { AppDataSource } from './data-source';
import { Product } from '../products/entities/product.entity';
import { Review } from '../reviews/entities/review.entity';

async function seed() {
  try {
    await AppDataSource.initialize();
    const productsRepo = AppDataSource.getRepository(Product);
    const reviewsRepo = AppDataSource.getRepository(Review);

    const productCount = await productsRepo.count();
    if (productCount === 0) {
      await productsRepo.save([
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
      console.log('✅ Seeded 4 initial CartHub products.');
    } else {
      console.log(`ℹ️  Products table already has ${productCount} row(s), skipping.`);
    }

    const reviewCount = await reviewsRepo.count();
    if (reviewCount === 0) {
      await reviewsRepo.save([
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
      console.log('✅ Seeded 3 initial CartHub reviews.');
    } else {
      console.log(`ℹ️  Reviews table already has ${reviewCount} row(s), skipping.`);
    }
  } catch (err) {
    console.error('❌ Seeding failed:', (err as Error).message);
    process.exitCode = 1;
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

seed();
