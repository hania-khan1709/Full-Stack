import 'reflect-metadata';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { DataSource } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Product } from '../products/entities/product.entity';
import { CartItem } from '../cart/entities/cart-item.entity';
import { Order } from '../orders/entities/order.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { Review } from '../reviews/entities/review.entity';
import { InitialSchema1733200000000 } from './migrations/1733200000000-InitialSchema';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const ENTITIES = [User, Product, CartItem, Order, OrderItem, Review];
export const MIGRATIONS = [InitialSchema1733200000000];

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'carthub',
  entities: ENTITIES,
  migrations: MIGRATIONS,
  synchronize: false,
});
