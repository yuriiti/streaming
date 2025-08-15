import path from 'node:path';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const TX_GRPC_URL = process.env.TX_GRPC_URL || '127.0.0.1:50052';
const GRPC_MAX_MB_RAW = process.env.GRPC_MAX_MB ?? '64';
const MAX_LEN =
  GRPC_MAX_MB_RAW === '-1' ? -1 : Number(GRPC_MAX_MB_RAW) * 1024 * 1024;
const PROTO_PATH = path.join(process.cwd(), 'protos/transactions.proto');

const userId = Number(process.env.USER_ID || 1);
const total = Number(process.env.TOTAL || 10000);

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
    {
      'grpc.max_receive_message_length': MAX_LEN,
      'grpc.max_send_message_length': MAX_LEN,
    },
  );

  client.GetTransactionsAll({ userId, total }, (err: Error, res: any) => {
    if (err) {
      console.error('gRPC unary error:', err.message);
      process.exit(1);
    }
    console.log('items.length=', res.items?.length);
    console.log('server heapUsedMB=', res.heapUsedMB, 'rssMB=', res.rssMB);
    process.exit(0);
  });
}

void main();
