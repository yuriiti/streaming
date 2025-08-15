import { initTRPC } from '@trpc/server';
import { z } from 'zod';

export type Context = object;
export const createContext = (): Context => ({}) as const;

const t = initTRPC.context<Context>().create();

export const appRouter = t.router({
  getUser: t.procedure
    .input(z.object({ id: z.number().int().positive() }))
    .query(({ input }) => {
      // TODO: wire to TCP users microservice via ClientProxy if desired
      return { id: input.id, name: input.id === 1 ? 'Alice' : 'Bob' };
    }),
});

export type AppRouter = typeof appRouter;
