import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { UsersGrpcService } from './users-grpc.service';

@Controller()
export class UsersGrpcController {
  constructor(private readonly usersGrpcService: UsersGrpcService) {}

  @GrpcMethod('UsersService', 'GetUser')
  getUser(data: { id: number }) {
    return this.usersGrpcService.getUser(data.id);
  }
}
