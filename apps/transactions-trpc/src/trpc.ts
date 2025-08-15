import { initTRPC } from '@trpc/server';
import { z } from 'zod';

type Req = import('express').Request;
type Res = import('express').Response;

export type Context = { req: Req; res: Res };
export const createContext = ({
  req,
  res,
}: {
  req: Req;
  res: Res;
}): Context => ({ req, res });

const t = initTRPC.context<Context>().create();

// SSE helpers to use with ctx.res inside procedures or external handlers
export const sse = {
  open(res: Res) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');
  },
  send(res: Res, data: unknown) {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  },
  event(res: Res, event: string, data?: unknown) {
    res.write(`event: ${event}\n`);
    if (data !== undefined) {
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    } else {
      res.write(`data: {}\n\n`);
    }
  },
  close(res: Res) {
    res.end();
  },
};

export const appRouter = t.router({
  makeTransaction: t.procedure
    .input(
      z.object({
        userId: z.number().int().positive(),
        amount: z.number().positive(),
      }),
    )
    .mutation(({ input }) => {
      // TODO: wire to TCP transactions microservice via ClientProxy
      return { ok: true as const, userId: input.userId, amount: input.amount };
    }),
  // Starts an SSE stream; replies immediately with headers
  // Then streaming is actually handled by the express /sse route in main.ts
  openSse: t.procedure
    .input(
      z.object({
        userId: z.number().int().positive(),
        total: z.number().int().min(0).default(50),
        chunkSize: z.number().int().min(1).max(100).default(20),
      }),
    )
    .mutation(({ ctx }) => {
      sse.open(ctx.res);
      sse.event(ctx.res, 'opened');
      return null;
    }),
  getTransactions: t.procedure
    .input(
      z.object({
        userId: z.number().int().positive(),
        total: z.number().int().min(0).default(50),
        chunkSize: z.number().int().min(1).max(100).default(20),
      }),
    )
    .query(({ input }) => {
      // Placeholder returns summary; streaming over HTTP needs different adapter (SSE/WebSocket)
      return { planned: input.total, chunkSize: input.chunkSize };
    }),
});

export type AppRouter = typeof appRouter;
