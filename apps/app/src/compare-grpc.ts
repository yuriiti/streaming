import path from 'node:path';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const TX_GRPC_URL = process.env.TX_GRPC_URL || '127.0.0.1:50052';
const PROTO_PATH = path.join(process.cwd(), 'protos/transactions.proto');

const userId = Number(process.env.USER_ID || 1);
const total = Number(process.env.TOTAL || 50000);
const chunkSize = Number(process.env.CHUNK || 1000);

function loadClient() {
  const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });
  const proto = grpc.loadPackageDefinition(packageDefinition) as any;
  const client = new proto.transactions.TransactionsService(
    TX_GRPC_URL,
    grpc.credentials.createInsecure(),
  );
  return client;
}

async function main() {
  const client = loadClient();

  // Streaming
  let streamCount = 0;
  await new Promise<void>((resolve, reject) => {
    const call = client.GetTransactions({ userId, total, chunkSize });
    call.on('data', (_item: any) => {
      streamCount += 1;
    });
    call.on('error', (err: Error) => reject(err));
    call.on('end', () => resolve());
  });
  console.log('stream items=', streamCount);

  // Non-streaming
  const unaryRes: any = await new Promise((resolve, reject) => {
    client.GetTransactionsAll({ userId, total }, (err: Error, res: any) => {
      if (err) return reject(err);
      resolve(res);
    });
  });
  console.log(
    'all items=',
    unaryRes.items?.length,
    'server mem MB:',
    unaryRes.heapUsedMB,
    unaryRes.rssMB,
  );
}

void main();
