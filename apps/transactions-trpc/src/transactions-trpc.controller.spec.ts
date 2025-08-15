import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsTrpcController } from './transactions-trpc.controller';
import { TransactionsTrpcService } from './transactions-trpc.service';

describe('TransactionsTrpcController', () => {
  let transactionsTrpcController: TransactionsTrpcController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsTrpcController],
      providers: [TransactionsTrpcService],
    }).compile();

    transactionsTrpcController = app.get<TransactionsTrpcController>(
      TransactionsTrpcController,
    );
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(transactionsTrpcController.getHello()).toBe('Hello World!');
    });
  });
});
