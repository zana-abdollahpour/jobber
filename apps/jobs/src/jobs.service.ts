import { readFileSync } from 'node:fs';
import { DiscoveryService } from '@nestjs/core';
import { InstanceWrapper } from '@nestjs/core/internal';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
} from '@nestjs/common';

import { JobMetadataDecorator } from './decorators/job.decorator';
import { JobMetadata } from './interfaces/job-metadata.interface';
import { AbstractJob } from './jobs/job.abstract';
import { UPLOAD_FILE_PATH } from './uploads/constants';
import { PrismaService } from './prisma/prisma.service';
import { JobStatus } from './models/job-status.enum';

interface DiscoveredJob {
  wrapper: InstanceWrapper;
  meta: JobMetadata;
}

@Injectable()
export class JobsService implements OnModuleInit {
  private jobs: DiscoveredJob[] = [];

  constructor(
    private readonly discoveryService: DiscoveryService,
    private readonly prismaService: PrismaService,
  ) {}

  async getJob(id: number) {
    return this.prismaService.job.findUnique({ where: { id } });
  }

  async getJobs() {
    return this.prismaService.job.findMany();
  }

  async onModuleInit() {
    const wrappers = this.discoveryService.getProviders({
      metadataKey: JobMetadataDecorator.KEY,
    });

    this.jobs = wrappers.map((wrapper) => ({
      wrapper: wrapper,
      meta: this.discoveryService.getMetadataByDecorator(
        JobMetadataDecorator,
        wrapper,
      ) as JobMetadata,
    }));
  }

  async acknowledge(jobId: number) {
    const result = await this.prismaService.job.updateMany({
      where: {
        id: jobId,
        ended: null,
        completed: {
          lt: this.prismaService.job.fields.size,
        },
      },
      data: {
        completed: {
          increment: 1,
        },
      },
    });

    if (result.count === 0) {
      const job = await this.prismaService.job.findUnique({
        where: { id: jobId },
      });

      if (!job) {
        throw new BadRequestException(`Job with id ${jobId} not found`);
      }

      return job;
    }

    const job = await this.prismaService.job.findUnique({
      where: { id: jobId },
    });

    if (job && job.completed >= job.size) {
      return this.prismaService.job.update({
        where: { id: jobId },
        data: {
          status: JobStatus.COMPLETED,
          ended: new Date(),
        },
      });
    }

    return job;
  }

  private getFile(fileName?: string) {
    if (!fileName) {
      return;
    }

    try {
      return JSON.parse(
        readFileSync(`${UPLOAD_FILE_PATH}/${fileName}`, 'utf-8'),
      );
    } catch (err) {
      throw new InternalServerErrorException(
        `Failed to read file: ${fileName}`,
      );
    }
  }

  async executeJob(name: string, data: object) {
    const job = this.jobs.find((job) => job.meta.name === name);

    if (!job) {
      throw new BadRequestException(`Job '${name}' does not exist`);
    }

    if (!(job.wrapper.instance instanceof AbstractJob)) {
      throw new InternalServerErrorException(
        'Job is not an instance of AbstractJob',
      );
    }

    return job.wrapper.instance.execute(
      'fileName' in data ? this.getFile(data.fileName as string) : data,
      job.meta.name,
    );
  }

  getJobMetadata() {
    return this.jobs.map((job) => job.meta);
  }
}
