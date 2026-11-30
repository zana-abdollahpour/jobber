import { PulsarClient } from '@jobber/pulsar';

import { FibonacciMessage } from '@jobber/pulsar';
import { Jobs } from '@jobber/nestjs';

import { Job } from '../../decorators/job.decorator';
import { AbstractJob } from '../job.abstract';
import { PrismaService } from '../../prisma/prisma.service';

@Job({
  name: Jobs.FIBONACCI,
  description: 'Generates a Fibonacci sequence and stores it in the database',
})
export class FibonacciJob extends AbstractJob<FibonacciMessage> {
  protected messageClass = FibonacciMessage;

  constructor(pulsarClient: PulsarClient, prismaService: PrismaService) {
    super(pulsarClient, prismaService);
  }

  public async execute() {
    console.log("I'm running Fibonacci and happy for it");
  }
}
