import { Inject, Injectable } from '@nestjs/common';
import type { ClientGrpc } from '@nestjs/microservices';
import { iterate } from 'fibonacci';

import { Jobs } from '@jobber/nestjs';
import { Packages } from '@jobber/grpc';
import { PulsarClient } from '@jobber/pulsar';
import { FibonacciMessage } from '@jobber/pulsar';

import { JobConsumer } from '../jobs.consumer';

@Injectable()
export class FibonacciConsumer extends JobConsumer<FibonacciMessage> {
  constructor(
    pulsarClient: PulsarClient,
    @Inject(Packages.JOBS) jobsClient: ClientGrpc,
  ) {
    super(Jobs.FIBONACCI, pulsarClient, jobsClient);
  }

  protected async execute(data: FibonacciMessage): Promise<void> {
    const result = iterate(data.iterations);
    this.logger.log(result);
  }
}
