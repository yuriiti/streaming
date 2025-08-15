import { Module } from '@nestjs/common';
import { TransactionsTrpcController } from './transactions-trpc.controller';
import { TransactionsTrpcService } from './transactions-trpc.service';

@Module({
  imports: [],
  controllers: [TransactionsTrpcController],
  providers: [TransactionsTrpcService],
})
export class TransactionsTrpcModule {}
