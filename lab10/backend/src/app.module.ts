import {
  MiddlewareConsumer,
  Module,
  NestModule,
  ValidationPipe,
} from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  APP_FILTER,
  APP_GUARD,
  APP_INTERCEPTOR,
  APP_PIPE,
} from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { User } from './users/entities/user.entity';
import { Product } from './products/entities/product.entity';
import { CartItem } from './cart/entities/cart-item.entity';
import { Order } from './orders/entities/order.entity';
import { OrderItem } from './orders/entities/order-item.entity';
import { Review } from './reviews/entities/review.entity';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './products/products.module';
import { CartModule } from './cart/cart.module';
import { OrdersModule } from './orders/orders.module';
import { ReviewsModule } from './reviews/reviews.module';
import { SeedService } from './seed.service';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor';
import { SanitizeResponseInterceptor } from './common/interceptors/sanitize-response.interceptor';
import { TrimStringsPipe } from './common/pipes/trim-strings.pipe';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

const ENTITIES = [User, Product, CartItem, Order, OrderItem, Review];

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: path.resolve(__dirname, '..', '..'),
      exclude: ['/api/(.*)', '/backend/(.*)', '/data/(.*)'],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const dbType = config.get<string>('DB_TYPE', 'postgres');

        if (dbType === 'postgres' || dbType === 'mysql') {
          return {
            type: dbType,
            host: config.get<string>('DB_HOST', 'localhost'),
            port: Number(
              config.get<string>(
                'DB_PORT',
                dbType === 'postgres' ? '5432' : '3306',
              ),
            ),
            username: config.get<string>('DB_USERNAME', 'postgres'),
            password: config.get<string>('DB_PASSWORD', 'postgres'),
            database: config.get<string>('DB_NAME', 'carthub'),
            entities: ENTITIES,
            synchronize: false,
          };
        }

        const dbPath = path.resolve(
          process.cwd(),
          config.get<string>('DB_PATH', 'data/carthub.sqlite'),
        );
        fs.mkdirSync(path.dirname(dbPath), { recursive: true });

        return {
          type: 'sqljs' as const,
          location: dbPath,
          autoSave: true,
          entities: ENTITIES,
          synchronize: true,
        };
      },
    }),
    UsersModule,
    AuthModule,
    ProductsModule,
    CartModule,
    OrdersModule,
    ReviewsModule,
  ],
  providers: [
    SeedService,
    // 2. Guards (run after Middleware)
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    // 3. Interceptors (pre- and post-controller execution)
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: TimeoutInterceptor },
    { provide: APP_INTERCEPTOR, useClass: SanitizeResponseInterceptor },
    // 4. Pipes (input transformation & DTO validation)
    { provide: APP_PIPE, useClass: TrimStringsPipe },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: false,
      }),
    },
    // 5. Exception Filter (catches & formats all errors)
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule implements NestModule {
  // 1. Middleware (first stage of the NestJS request pipeline)
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
