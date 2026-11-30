require('module-alias/register');
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { GrpcOptions, Transport } from '@nestjs/microservices';

import { init } from '@jobber/nestjs';
import { Packages } from '@jobber/grpc';

import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  await init(app);
  app.connectMicroservice<GrpcOptions>({
    transport: Transport.GRPC,
    options: {
      url: app.get(ConfigService).getOrThrow('PRODUCTS_GRPC_SERVICE_URL'),
      package: Packages.AUTH,
      protoPath: require.resolve('@jobber/grpc/products.proto'),
    },
  });
  await app.startAllMicroservices();
}
void bootstrap();
