import { Injectable } from '@nestjs/common';
import { iterate } from 'fibonacci';

import { PulsarClient, PulsarConsumer } from '@jobber/pulsar';
import { FibonacciMessage } from '@jobber/pulsar';
import { Jobs } from '@jobber/nestjs';

@Injectable()
export class FibonacciConsumer extends PulsarConsumer<FibonacciMessage> {
  constructor(pulsarClient: PulsarClient) {
    super(pulsarClient, Jobs.FIBONACCI);
  }

  protected async onMessage(data: FibonacciMessage): Promise<void> {
    const result = iterate(data.iterations);
    this.logger.log(result);
  }
}
