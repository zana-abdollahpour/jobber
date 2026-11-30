import { Inject, Injectable } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';

import { DATABASE_CONNECTION } from '../database/database.connection';
import { CategoriesService } from '../categories/categories.service';

import * as schema from './schema';

@Injectable()
export class ProductsService {
  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly database: NodePgDatabase<typeof schema>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async createProduct(
    product: Omit<typeof schema.products.$inferSelect, 'id'>,
  ) {
    const values = { ...product };
    if (product.category) {
      const category = await this.categoriesService.getCategoryByName(
        product.category,
      );
      if (category && values.price && category.charge) {
        values.price += category.charge;
      }
    }
    await this.database.insert(schema.products).values(values);
  }
}
