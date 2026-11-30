import { Module } from '@nestjs/common';

import { CategoriesModule } from '../categories/categories.module';

import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';

@Module({
  imports: [CategoriesModule],
  providers: [ProductsService],
  controllers: [ProductsController],
})
export class ProductsModule {}
