import { BadRequestException, OnModuleDestroy, Type } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { Producer } from 'pulsar-client';

import { PulsarClient, serialize } from '@jobber/pulsar';

import { PrismaService } from '../prisma/prisma.service';
import { JobStatus } from '../models/job-status.enum';

export abstract class AbstractJob<TData extends object>
  implements OnModuleDestroy
{
  private producer: Producer;
  protected abstract messageClass: Type;

  constructor(
    private readonly pulsarClient: PulsarClient,
    private readonly prismaService: PrismaService,
  ) {}

  async onModuleDestroy() {
    await this.producer.close();
  }

  private async send(data: TData) {
    await this.producer.send({ data: serialize(data) });
  }

  private async validateData(data: TData) {
    const errors = await validate(plainToInstance(this.messageClass, data));
    if (errors.length) {
      throw new BadRequestException(
        `Job is invalid: ${JSON.stringify(errors)}`,
      );
    }
  }

  public async execute(data: TData, jobName: string) {
    await this.validateData(data);

    if (!this.producer) {
      this.producer = await this.pulsarClient.createProducer(jobName);
    }

    const isArrayOfJobs = Array.isArray(data);

    const job = await this.prismaService.job.create({
      data: {
        name: jobName,
        size: isArrayOfJobs ? data.length : 1,
        completed: 0,
        status: JobStatus.IN_PROGRESS,
      },
    });

    if (isArrayOfJobs) {
      await Promise.allSettled(
        data.map((msg) => this.send({ ...msg, jobId: job.id })),
      );
    } else {
      await this.send({ ...data, jobId: job.id });
    }
    return job;
  }
}
