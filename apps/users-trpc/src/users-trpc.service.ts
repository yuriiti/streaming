import { Injectable } from '@nestjs/common';

@Injectable()
export class UsersTrpcService {
  getHello(): string {
    return 'Hello World!';
  }
}
