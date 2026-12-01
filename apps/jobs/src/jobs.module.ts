import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { DiscoveryModule } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';

import { Packages } from '@jobber/grpc';
import { PulsarModule } from '@jobber/pulsar';

import { JobsService } from './jobs.service';
import { JobsResolver } from './jobs.resolver';
import { FibonacciJob } from './jobs/fibonacci/fibonacci.job';
import { LoadProductsJob } from './jobs/products/load-products.job';
import { PrismaModule } from './prisma/prisma.module';
import { JobsController } from './jobs.controller';

@Module({
  imports: [
    DiscoveryModule,
    PulsarModule,
    PrismaModule,
    ClientsModule.registerAsync([
      {
        name: Packages.AUTH,
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.GRPC,
          options: {
            url: configService.getOrThrow('AUTH_GRPC_SERVICE_URL'),
            package: Packages.AUTH,
            protoPath: require.resolve('@jobber/grpc/auth.proto'),
          },
        }),
      },
    ]),
  ],
  providers: [JobsResolver, JobsService, FibonacciJob, LoadProductsJob],
  controllers: [JobsController],
})
export class JobsModule {}
