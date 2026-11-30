import { Injectable } from '@nestjs/common';

import {
  LoadProductsMessage,
  PulsarClient,
  PulsarConsumer,
} from '@jobber/pulsar';
import { Jobs } from '@jobber/nestjs';

@Injectable()
export class LoadProductsConsumer extends PulsarConsumer<LoadProductsMessage> {
  constructor(pulsarClient: PulsarClient) {
    super(pulsarClient, Jobs.LOAD_PRODUCTS);
  }

  protected override async onMessage(
    message: LoadProductsMessage,
  ): Promise<void> {
    throw new Error('Method not implemented.');
  }
}
