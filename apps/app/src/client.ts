import { ClientProxyFactory, Transport } from '@nestjs/microservices';

async function main() {
  const txClient = ClientProxyFactory.create({
    transport: Transport.TCP,
    options: {
      host: process.env.TX_HOST || '127.0.0.1',
      port: parseInt(process.env.TX_PORT || '4002', 10),
    },
  });
  const result = await txClient
    .send<{ ok: boolean; userId?: number; amount?: number; reason?: string }>(
      { cmd: 'make_transaction' },
      {
        userId: Number(process.env.USER_ID || 1),
        amount: Number(process.env.AMOUNT || 99),
      },
    )
    .toPromise();
  console.log(result);
  process.exit(0);
}

void main();
