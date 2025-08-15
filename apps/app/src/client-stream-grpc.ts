import path from 'node:path';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const TX_GRPC_URL = process.env.TX_GRPC_URL || '127.0.0.1:50052';
const PROTO_PATH = path.join(process.cwd(), 'protos/transactions.proto');

const userId = Number(process.env.USER_ID || 1);
const total = Number(process.env.TOTAL || 45);
const chunkSize = Number(process.env.CHUNK || 10);

async function main() {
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

  let count = 0;
  const call = client.GetTransactions({ userId, total, chunkSize });

  call.on('data', (item: { id: number; userId: number; amount: number }) => {
    // if (count % chunkSize === 0) {
    //   console.log('item', item);
    // }
    count += 1;
  });

  call.on('error', (err: Error) => {
    console.error('gRPC stream error:', err.message);
    process.exit(1);
  });

  call.on('end', () => {
    console.log('done, items=', count);
    process.exit(0);
  });
}

void main();
