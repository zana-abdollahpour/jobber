import { Controller, UseInterceptors } from '@nestjs/common';

import {
  CreateProductRequest,
  CreateProductResponse,
  GrpcLoggingInterceptor,
  ProductsServiceController,
  ProductsServiceControllerMethods,
} from '@jobber/grpc';

import { ProductsService } from './products.service';

@Controller('products')
@ProductsServiceControllerMethods()
@UseInterceptors(GrpcLoggingInterceptor)
export class ProductsController implements ProductsServiceController {
  constructor(private readonly productsService: ProductsService) {}

  createProduct(request: CreateProductRequest) {
    return this.productsService.createProduct(request);
  }
}
