import { Inject, Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';

import {
  LoadProductsMessage,
  PulsarClient,
  PulsarConsumer,
} from '@jobber/pulsar';
import {
  PRODUCTS_SERVICE_NAME,
  Packages,
  ProductsServiceClient,
} from '@jobber/grpc';
import { Jobs } from '@jobber/nestjs';
import type { ClientGrpc } from '@nestjs/microservices';

@Injectable()
export class LoadProductsConsumer extends PulsarConsumer<LoadProductsMessage> {
  private productsService: ProductsServiceClient;

  constructor(
    pulsarClient: PulsarClient,
    @Inject(Packages.PRODUCTS) private client: ClientGrpc,
  ) {
    super(pulsarClient, Jobs.LOAD_PRODUCTS);
    this.productsService = this.client.getService<ProductsServiceClient>(
      PRODUCTS_SERVICE_NAME,
    );
  }

  protected override async onMessage(
    message: LoadProductsMessage,
  ): Promise<void> {
    await firstValueFrom(this.productsService.createProduct(message));
  }
}
