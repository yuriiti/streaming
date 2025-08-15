import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'node:path';
import { UsersGrpcModule } from './users-grpc.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    UsersGrpcModule,
    {
      transport: Transport.GRPC,
      options: {
        package: 'users',
        protoPath: join(process.cwd(), 'protos/users.proto'),
        url: process.env.USERS_GRPC_URL || '0.0.0.0:50051',
      },
    },
  );
  await app.listen();
}
void bootstrap();
