import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { TransactionsModule } from './transactions.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    TransactionsModule,
    {
      transport: Transport.TCP,
      options: {
        host: process.env.TX_HOST || '127.0.0.1',
        port: parseInt(process.env.TX_PORT || '4002', 10),
      },
    },
  );
  await app.listen();
}
void bootstrap();
