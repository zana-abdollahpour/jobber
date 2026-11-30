import { Module } from '@nestjs/common';

import { PulsarModule } from '@jobber/pulsar';

import { LoadProductsConsumer } from './load-products.consumer';

@Module({
  providers: [PulsarModule, LoadProductsConsumer],
})
export class LoadProductsModule {}
