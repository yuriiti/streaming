import { Controller, Get } from '@nestjs/common';
import { TransactionsTrpcService } from './transactions-trpc.service';

@Controller()
export class TransactionsTrpcController {
  constructor(
    private readonly transactionsTrpcService: TransactionsTrpcService,
  ) {}

  @Get()
  getHello(): string {
    return this.transactionsTrpcService.getHello();
  }
}
