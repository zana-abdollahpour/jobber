import { Jobs } from '@jobber/nestjs';
import { LoadProductsMessage, PulsarClient } from '@jobber/pulsar';

import { Job } from '../../decorators/job.decorator';
import { AbstractJob } from '../job.abstract';

@Job({
  name: Jobs.LOAD_PRODUCTS,
  description:
    'Loads uploaded products data into the Database after enrichment',
})
export class LoadProductsJob extends AbstractJob<LoadProductsMessage> {
  protected messageClass = LoadProductsMessage;

  constructor(pulsarClient: PulsarClient) {
    super(pulsarClient);
  }
}
