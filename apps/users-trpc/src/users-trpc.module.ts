import { Module } from '@nestjs/common';
import { UsersTrpcController } from './users-trpc.controller';
import { UsersTrpcService } from './users-trpc.service';

@Module({
  imports: [],
  controllers: [UsersTrpcController],
  providers: [UsersTrpcService],
})
export class UsersTrpcModule {}
