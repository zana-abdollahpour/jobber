import { ClientGrpc } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

import { PulsarClient, PulsarConsumer } from '@jobber/pulsar';
import {
  AcknowledgeRequest,
  JOBS_SERVICE_NAME,
  JobsServiceClient,
} from '@jobber/grpc';

export abstract class JobConsumer<
  TRequest extends AcknowledgeRequest,
> extends PulsarConsumer<TRequest> {
  private jobsService: JobsServiceClient;

  constructor(
    topic: string,
    pulsarClient: PulsarClient,
    private readonly grpcClient: ClientGrpc,
  ) {
    super(pulsarClient, topic);
    this.jobsService = this.grpcClient.getService(JOBS_SERVICE_NAME);
  }

  protected abstract execute(message: TRequest): Promise<void>;

  protected override async onMessage(message: TRequest): Promise<void> {
    await this.execute(message);
    await firstValueFrom(this.jobsService.acknowledge(message));
  }
}
