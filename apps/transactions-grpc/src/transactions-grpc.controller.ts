import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { TransactionsGrpcService } from './transactions-grpc.service';

@Controller()
export class TransactionsGrpcController {
  constructor(
    private readonly transactionsGrpcService: TransactionsGrpcService,
  ) {}

  @GrpcMethod('TransactionsService', 'MakeTransaction')
  makeTransaction(data: { userId: number; amount: number }) {
    return this.transactionsGrpcService.create(data.userId, data.amount);
  }

  // Server streaming (unary request -> stream response)
  @GrpcMethod('TransactionsService', 'GetTransactions')
  getTransactions(data: { userId: number; total: number; chunkSize: number }) {
    return this.transactionsGrpcService.streamItems(data);
  }

  // Unary, non-streaming version returning all items with memory stats
  @GrpcMethod('TransactionsService', 'GetTransactionsAll')
  getTransactionsAll(data: { userId: number; total: number }) {
    return this.transactionsGrpcService.listAll(data);
  }
}
