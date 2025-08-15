import { Module } from '@nestjs/common';
import { TransactionsGrpcController } from './transactions-grpc.controller';
import { TransactionsGrpcService } from './transactions-grpc.service';

@Module({
  imports: [],
  controllers: [TransactionsGrpcController],
  providers: [TransactionsGrpcService],
})
export class TransactionsGrpcModule {}
