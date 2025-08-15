import { NestFactory } from '@nestjs/core';
import { UsersTrpcModule } from './users-trpc.module';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import { appRouter, createContext } from './trpc';

async function bootstrap() {
  const app = await NestFactory.create(UsersTrpcModule);
  app.use(
    '/trpc',
    createExpressMiddleware({ router: appRouter, createContext }),
  );
  await app.listen(process.env.USERS_TRPC_PORT ?? 3011);
}
void bootstrap();
