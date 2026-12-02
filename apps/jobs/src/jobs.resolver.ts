import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';

import { GqlAuthGuard } from '@jobber/graphql';

import { JobsService } from './jobs.service';
import { JobMetadata } from './models/job-metadata.model';
import { ExecuteJobInput } from './dtos/execute-job.input';
import { Job } from './models/job.model';

@Resolver()
export class JobsResolver {
  constructor(private readonly jobsService: JobsService) {}

  @UseGuards(GqlAuthGuard)
  @Query(() => [JobMetadata], { name: 'jobsMetadata' })
  async getJobMetadata() {
    return this.jobsService.getJobMetadata();
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => Job, { name: 'job' })
  async getJob(@Args('id') id: number) {
    return this.jobsService.getJob(id);
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => [Job], { name: 'jobs' })
  async getJobs() {
    return this.jobsService.getJobs();
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => Job)
  async executeJob(@Args('executeJobInput') executeJobInput: ExecuteJobInput) {
    return this.jobsService.executeJob(
      executeJobInput.name,
      executeJobInput.data,
    );
  }
}
