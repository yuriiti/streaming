import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { UsersModule } from './users.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    UsersModule,
    {
      transport: Transport.TCP,
      options: {
        host: process.env.USERS_HOST || '127.0.0.1',
        port: parseInt(process.env.USERS_PORT || '4001', 10),
      },
    },
  );
  await app.listen();
}
void bootstrap();
