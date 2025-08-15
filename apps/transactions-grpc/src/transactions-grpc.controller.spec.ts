import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsGrpcController } from './transactions-grpc.controller';
import { TransactionsGrpcService } from './transactions-grpc.service';

describe('TransactionsGrpcController', () => {
  let transactionsGrpcController: TransactionsGrpcController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsGrpcController],
      providers: [TransactionsGrpcService],
    }).compile();

    transactionsGrpcController = app.get<TransactionsGrpcController>(
      TransactionsGrpcController,
    );
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(transactionsGrpcController.getHello()).toBe('Hello World!');
    });
  });
});
