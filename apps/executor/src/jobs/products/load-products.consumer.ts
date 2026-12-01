import { Inject, Injectable } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

import { Jobs } from '@jobber/nestjs';
import { LoadProductsMessage, PulsarClient } from '@jobber/pulsar';
import {
  PRODUCTS_SERVICE_NAME,
  Packages,
  ProductsServiceClient,
} from '@jobber/grpc';

import { JobConsumer } from '../jobs.consumer';

@Injectable()
export class LoadProductsConsumer extends JobConsumer<LoadProductsMessage> {
  private productsService: ProductsServiceClient;

  constructor(
    pulsarClient: PulsarClient,
    @Inject(Packages.JOBS) jobsClient: ClientGrpc,
    @Inject(Packages.PRODUCTS) private productsClient: ClientGrpc,
  ) {
    super(Jobs.LOAD_PRODUCTS, pulsarClient, jobsClient);
    this.productsService =
      this.productsClient.getService<ProductsServiceClient>(
        PRODUCTS_SERVICE_NAME,
      );
  }

  protected override async execute(
    message: LoadProductsMessage,
  ): Promise<void> {
    await firstValueFrom(this.productsService.createProduct(message));
  }
}
