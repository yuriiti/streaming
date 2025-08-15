import { Module } from '@nestjs/common';
import { UsersGrpcController } from './users-grpc.controller';
import { UsersGrpcService } from './users-grpc.service';

@Module({
  imports: [],
  controllers: [UsersGrpcController],
  providers: [UsersGrpcService],
})
export class UsersGrpcModule {}
