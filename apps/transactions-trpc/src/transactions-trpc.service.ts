import { Injectable } from '@nestjs/common';

@Injectable()
export class TransactionsTrpcService {
  getHello(): string {
    return 'Hello World!';
  }
}
