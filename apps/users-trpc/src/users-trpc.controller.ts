import { Controller, Get } from '@nestjs/common';
import { UsersTrpcService } from './users-trpc.service';

@Controller()
export class UsersTrpcController {
  constructor(private readonly usersTrpcService: UsersTrpcService) {}

  @Get()
  getHello(): string {
    return this.usersTrpcService.getHello();
  }
}
