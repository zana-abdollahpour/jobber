import { Module } from '@nestjs/common';

import { LoggerModule } from '@jobber/nestjs';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule,
    DatabaseModule,
    ProductsModule,
  ],
})
export class AppModule {}
