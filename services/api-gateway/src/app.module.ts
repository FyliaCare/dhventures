import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { ClientsModule, Transport } from '@nestjs/microservices';
import * as redisStore from 'cache-manager-redis-store';
import { join } from 'path';

import configuration from './config/configuration';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { CartModule } from './cart/cart.module';
import { PaymentsModule } from './payments/payments.module';
import { InventoryModule } from './inventory/inventory.module';
import { CategoriesModule } from './categories/categories.module';
import { BrandsModule } from './brands/brands.module';
import { ShipmentsModule } from './shipments/shipments.module';
import { PromotionsModule } from './promotions/promotions.module';
import { ReviewsModule } from './reviews/reviews.module';
import { RolesModule } from './roles/roles.module';
import { ChatModule } from './chat/chat.module';
// import { NotificationsModule } from './notifications/notifications.module';
// import { HealthModule } from './health/health.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: ['.env.local', '.env'],
    }),

    // Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: (process.env.DB_TYPE as any) || 'sqlite',
        database: process.env.DB_DATABASE || './afrimall.db',
        ...(process.env.DB_TYPE === 'postgres' && {
          host: configService.get('database.host'),
          port: configService.get('database.port'),
          username: configService.get('database.username'),
          password: configService.get('database.password'),
        }),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: process.env.DB_SYNCHRONIZE === 'true' || configService.get('NODE_ENV') === 'development',
        logging: process.env.DB_LOGGING === 'true' || configService.get('NODE_ENV') === 'development',
        ssl: configService.get('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
      }),
      inject: [ConfigService],
    }),

    // GraphQL (disabled temporarily until resolvers are implemented)
    // GraphQLModule.forRoot<ApolloDriverConfig>({
    //   driver: ApolloDriver,
    //   autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
    //   sortSchema: true,
    //   playground: true,
    //   context: ({ req, res }: any) => ({ req, res }),
    //   formatError: (error: any) => {
    //     return {
    //       message: error.message,
    //       code: error.extensions?.code,
    //       path: error.path,
    //     };
    //   },
    // }),

    // Cache (conditional)
    ...(process.env.REDIS_ENABLED === 'true' ? [
      CacheModule.registerAsync({
        imports: [ConfigModule],
        useFactory: async (configService: ConfigService) => ({
          store: redisStore as any,
          host: configService.get('redis.host'),
          port: configService.get('redis.port'),
          ttl: 600,
        }),
        inject: [ConfigService],
        isGlobal: true,
      }),
    ] : [
      CacheModule.register({ isGlobal: true })
    ]),

    // Rate limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),

    // Kafka microservices (conditional)
    ...(process.env.KAFKA_ENABLED === 'true' ? [
      ClientsModule.registerAsync([
        {
          name: 'KAFKA_SERVICE',
          imports: [ConfigModule],
          useFactory: (configService: ConfigService) => ({
            transport: Transport.KAFKA,
            options: {
              client: {
                clientId: 'api-gateway',
                brokers: [configService.get('kafka.brokers') || 'localhost:9092'],
              },
              consumer: {
                groupId: 'api-gateway-consumer',
              },
            },
          }),
          inject: [ConfigService],
        },
      ]),
    ] : []),

    // Feature modules
    AuthModule,
    UsersModule,
    ProductsModule,
    OrdersModule,
    CartModule,
    PaymentsModule,
    InventoryModule,
    CategoriesModule,
    BrandsModule,
    ShipmentsModule,
    PromotionsModule,
    ReviewsModule,
    RolesModule,
    ChatModule,
    // NotificationsModule,
    // HealthModule,
  ],
})
export class AppModule {}
