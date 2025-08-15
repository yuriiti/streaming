import { ClientProxyFactory, Transport } from '@nestjs/microservices';

async function main() {
  const txClient = ClientProxyFactory.create({
    transport: Transport.TCP,
    options: {
      host: process.env.TX_HOST || '127.0.0.1',
      port: parseInt(process.env.TX_PORT || '4002', 10),
    },
  });

  const total = Number(process.env.TOTAL || 53);
  const chunkSize = Number(process.env.CHUNK || 20);

  const stream$ = txClient.send<
    { id: number; userId: number; amount: number }[]
  >(
    { cmd: 'get_transactions' },
    { userId: Number(process.env.USER_ID || 1), total, chunkSize },
  );

  await new Promise<void>((resolve, reject) => {
    let count = 0;
    stream$.subscribe({
      next: (chunk) => {
        count += chunk.length;
        console.log('chunk', chunk[0], '... size=', chunk.length);
      },
      error: reject,
      complete: () => {
        console.log('done, items=', count);
        resolve();
      },
    });
  });

  process.exit(0);
}

void main();
