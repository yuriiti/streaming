import { Test, TestingModule } from '@nestjs/testing';
import { UsersGrpcController } from './users-grpc.controller';
import { UsersGrpcService } from './users-grpc.service';

describe('UsersGrpcController', () => {
  let usersGrpcController: UsersGrpcController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [UsersGrpcController],
      providers: [UsersGrpcService],
    }).compile();

    usersGrpcController = app.get<UsersGrpcController>(UsersGrpcController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(usersGrpcController.getHello()).toBe('Hello World!');
    });
  });
});
