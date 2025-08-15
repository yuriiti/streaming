import { Injectable } from '@nestjs/common';
import { Observable, from } from 'rxjs';
import { performance } from 'node:perf_hooks';
import { setTimeout as delay } from 'node:timers/promises';

@Injectable()
export class TransactionsGrpcService {
  // Retained buffers to simulate high RSS memory usage (off-heap via Node Buffers)
  private retained: Buffer[] = [];
  private retainedBytes = 0;

  create(userId: number, amount: number) {
    if (!userId) {
      return { ok: false, reason: 'USER_NOT_FOUND', userId: 0, amount: 0 };
    }
    return { ok: true, userId, amount };
  }

  async listAll({ userId, total }: { userId: number; total: number }): Promise<{
    items: Array<{ id: number; userId: number; amount: number }>;
    produced: number;
    heapUsedMB: number;
    rssMB: number;
  }> {
    const totalN = Math.max(0, Number(total ?? 50));
    const cpuMs = Number(process.env.GRPC_SIM_CPU_MS || '0');
    const allocKb = Number(process.env.GRPC_SIM_ALLOC_KB || '0');
    const fetchDelayMs = Number(process.env.GRPC_FETCH_DELAY_MS || '0');
    const retainMb = Number(process.env.GRPC_RETAIN_MB || '0');

    if (fetchDelayMs > 0) {
      await delay(fetchDelayMs);
    }

    if (retainMb > 0) {
      this.retainMemory(retainMb);
    }
    const items: Array<{ id: number; userId: number; amount: number }> = [];
    for (let i = 1; i <= totalN; i++) {
      if (cpuMs > 0) {
        const start = performance.now();
        while (performance.now() - start < cpuMs) {
          // busy loop to simulate CPU
        }
      }
      if (allocKb > 0) {
        const tmp = new Uint8Array(allocKb * 1024);
        tmp[0] = 1;
        tmp[tmp.length - 1] = 1;
      }
      items.push({ id: i, userId, amount: 10 + (i % 10) });
    }
    const mu = process.memoryUsage();
    const res = {
      items,
      produced: items.length,
      heapUsedMB: Number((mu.heapUsed / 1024 / 1024).toFixed(1)),
      rssMB: Number((mu.rss / 1024 / 1024).toFixed(1)),
    };
    console.log(
      '[gRPC listAll] produced=',
      res.produced,
      'heapUsedMB=',
      res.heapUsedMB,
      'rssMB=',
      res.rssMB,
    );
    return res;
  }

  private retainMemory(targetMb: number) {
    // Allocate Buffers until retained RSS ~ targetMb (best-effort).
    // Use 64MB chunks to avoid fragmentation and excessive allocations.
    const MB = 1024 * 1024;
    const chunkMb = 64;
    const targetBytes = targetMb * MB;
    while (this.retainedBytes < targetBytes) {
      const remainingMb = Math.max(
        0,
        targetMb - Math.floor(this.retainedBytes / MB),
      );
      const allocThisMb = Math.min(chunkMb, Math.max(1, remainingMb));
      const buf = Buffer.alloc(allocThisMb * MB, 0);
      this.retained.push(buf);
      this.retainedBytes += buf.byteLength;
      const mu = process.memoryUsage();
      console.log(
        '[gRPC retain] retainedMB=',
        Math.floor(this.retainedBytes / MB),
        'heapUsedMB=',
        (mu.heapUsed / MB).toFixed(1),
        'rssMB=',
        (mu.rss / MB).toFixed(1),
      );
      // Safety: stop if RSS surpasses target by >256MB to avoid OOM
      if (mu.rss > targetBytes + 256 * MB) break;
    }
  }

  streamItems({
    userId,
    total,
    chunkSize,
  }: {
    userId: number;
    total: number;
    chunkSize: number;
  }): Observable<{ id: number; userId: number; amount: number }> {
    const totalN = Math.max(0, Number(total ?? 50));
    const chunkN = Math.max(1, Number(chunkSize ?? 20));
    const cpuMs = Number(process.env.GRPC_SIM_CPU_MS || '0');
    const allocKb = Number(process.env.GRPC_SIM_ALLOC_KB || '0');
    const logEvery = Math.max(1, Number(process.env.GRPC_LOG_EVERY || '1000'));
    const fetchDelayMs = Number(process.env.GRPC_FETCH_DELAY_MS || '0');

    const fetchBatch = async (
      startId: number,
      count: number,
    ): Promise<Array<{ id: number; userId: number; amount: number }>> => {
      if (fetchDelayMs > 0) {
        await delay(fetchDelayMs);
      }
      const items: Array<{ id: number; userId: number; amount: number }> = [];
      for (let j = 0; j < count; j++) {
        const id = startId + j;
        if (cpuMs > 0) {
          const start = performance.now();
          while (performance.now() - start < cpuMs) {
            // busy loop to simulate CPU
          }
        }
        if (allocKb > 0) {
          const tmp = new Uint8Array(allocKb * 1024);
          tmp[0] = 1;
          tmp[tmp.length - 1] = 1;
        }
        items.push({ id, userId, amount: 10 + (id % 10) });
      }
      return items;
    };

    async function* generate(): AsyncGenerator<{
      id: number;
      userId: number;
      amount: number;
    }> {
      let produced = 0;
      try {
        for (let i = 1; i <= totalN; i += chunkN) {
          const count = Math.min(chunkN, totalN - i + 1);
          const batch = await fetchBatch(i, count);
          for (const it of batch) {
            yield it;
          }
          produced += batch.length;
          if (produced && produced % logEvery === 0) {
            const mu = process.memoryUsage();
            console.log(
              '[gRPC stream] produced=',
              produced,
              'heapUsedMB=',
              (mu.heapUsed / 1024 / 1024).toFixed(1),
              'rssMB=',
              (mu.rss / 1024 / 1024).toFixed(1),
            );
          }
        }
      } finally {
        const mu = process.memoryUsage();
        console.log(
          '[gRPC stream] complete produced=',
          produced,
          'heapUsedMB=',
          (mu.heapUsed / 1024 / 1024).toFixed(1),
          'rssMB=',
          (mu.rss / 1024 / 1024).toFixed(1),
        );
      }
    }

    return from(generate());
  }
}
