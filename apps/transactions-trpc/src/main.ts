import { NestFactory } from '@nestjs/core';
import { TransactionsTrpcModule } from './transactions-trpc.module';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import { appRouter, createContext } from './trpc';
import type { Request, Response } from 'express';
import { ClientProxyFactory, Transport } from '@nestjs/microservices';
import { PATTERN } from '@app/shared/messages';
import type { TransactionItem } from '@app/shared/types';

async function bootstrap() {
  const app = await NestFactory.create(TransactionsTrpcModule);
  app.use(
    '/trpc',
    createExpressMiddleware({ router: appRouter, createContext }),
  );

  // Reuse a single TCP client to the transactions microservice
  const tcpClient = ClientProxyFactory.create({
    transport: Transport.TCP,
    options: {
      host: process.env.TX_HOST || '127.0.0.1',
      port: parseInt(process.env.TX_PORT || '4002', 10),
    },
  });

  // SSE endpoint that proxies the streaming observable from TCP microservice
  const expressApp = app.getHttpAdapter().getInstance();
  expressApp.get('/sse/getTransactions', (req: Request, res: Response) => {
    // Setup SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    // Allow CORS in dev
    res.setHeader('Access-Control-Allow-Origin', '*');

    const userId = Number((req.query.userId as string) ?? '1');
    const total = Number((req.query.total as string) ?? '50');
    const chunkSize = Number((req.query.chunkSize as string) ?? '20');

    const obs$ = tcpClient.send<TransactionItem[]>(PATTERN.TRANSACTIONS.GET, {
      userId,
      total,
      chunkSize,
    });

    const subscription = obs$.subscribe({
      next: (chunk) => {
        res.write(`data: ${JSON.stringify(chunk)}\n\n`);
      },
      error: (err) => {
        res.write(`event: error\n`);
        res.write(`data: ${JSON.stringify({ message: String(err) })}\n\n`);
        res.end();
      },
      complete: () => {
        res.write('event: end\n');
        res.write('data: end\n\n');
        res.end();
      },
    });

    req.on('close', () => subscription.unsubscribe());
  });
  await app.listen(process.env.TX_TRPC_PORT ?? 3012);
}
void bootstrap();
