import { ClientsModule, Transport } from '@nestjs/microservices';
import { Module } from '@nestjs/common';

import { Packages } from '@jobber/grpc';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: Packages.JOBS,
        inject: [ConfigService],
        useFactory: (configService: ConfigService) => ({
          transport: Transport.GRPC,
          options: {
            package: Packages.JOBS,
            protoPath: require.resolve('@jobber/grpc/jobs.porto'),
            url: configService.getOrThrow('JOBS_GRPC_SERVICE_URL'),
          },
        }),
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class JobClientsModule {}
