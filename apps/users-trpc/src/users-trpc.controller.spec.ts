import { Test, TestingModule } from '@nestjs/testing';
import { UsersTrpcController } from './users-trpc.controller';
import { UsersTrpcService } from './users-trpc.service';

describe('UsersTrpcController', () => {
  let usersTrpcController: UsersTrpcController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [UsersTrpcController],
      providers: [UsersTrpcService],
    }).compile();

    usersTrpcController = app.get<UsersTrpcController>(UsersTrpcController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(usersTrpcController.getHello()).toBe('Hello World!');
    });
  });
});
