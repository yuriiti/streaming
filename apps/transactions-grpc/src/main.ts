import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'node:path';
import { TransactionsGrpcModule } from './transactions-grpc.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    TransactionsGrpcModule,
    {
      transport: Transport.GRPC,
      options: {
        package: 'transactions',
        protoPath: join(process.cwd(), 'protos/transactions.proto'),
        url: process.env.TX_GRPC_URL || '0.0.0.0:50052',
        maxReceiveMessageLength: 64 * 1024 * 1024,
        maxSendMessageLength: 64 * 1024 * 1024,
      },
    },
  );
  await app.listen();
}
void bootstrap();
