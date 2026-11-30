import { Module } from '@nestjs/common';

import { LoggerModule } from '@jobber/nestjs';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { ProductsModule } from './products/products.module';
import { CategoriesModule } from './categories/categories.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule,
    DatabaseModule,
    ProductsModule,
    CategoriesModule,
  ],
})
export class AppModule {}
