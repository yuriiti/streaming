import { Controller } from '@nestjs/common';
import {
  ClientProxy,
  ClientProxyFactory,
  MessagePattern,
  Payload,
  Transport,
} from '@nestjs/microservices';
import { PATTERN } from '@app/shared/messages';
import type {
  MakeTransactionPayload,
  TransactionItem,
  TransactionResult,
  User,
} from '@app/shared/types';
import { firstValueFrom } from 'rxjs';
import { TransactionsService } from './transactions.service';
import { Observable, from, map } from 'rxjs';

@Controller()
export class TransactionsController {
  private usersClient: ClientProxy;

  constructor(private readonly transactionsService: TransactionsService) {
    this.usersClient = ClientProxyFactory.create({
      transport: Transport.TCP,
      options: {
        host: process.env.USERS_HOST || '127.0.0.1',
        port: parseInt(process.env.USERS_PORT || '4001', 10),
      },
    });
  }

  @MessagePattern(PATTERN.TRANSACTIONS.MAKE)
  async makeTransaction(
    @Payload() payload: MakeTransactionPayload,
  ): Promise<TransactionResult> {
    const user = await firstValueFrom(
      this.usersClient.send<User | undefined>(
        PATTERN.USERS.GET_USER,
        payload.userId,
      ),
    );
    return this.transactionsService.create(user, payload.amount);
  }

  // Stream transactions by chunks to avoid memory pressure
  @MessagePattern(PATTERN.TRANSACTIONS.GET)
  getTransactions(
    @Payload() payload: { userId: number; total?: number; chunkSize?: number },
  ): Observable<TransactionItem[]> {
    const total = Math.max(0, Number(payload.total ?? 100));
    const chunkSize = Math.max(1, Number(payload.chunkSize ?? 25));
    // Simulate large dataset lazily and chunk it
    const source = from(Array.from({ length: total }, (_, i) => i + 1)).pipe(
      map((i) => ({ id: i, userId: payload.userId, amount: 10 + (i % 10) })),
    );
    // Buffer manually into chunks of chunkSize and emit arrays
    return new Observable((subscriber) => {
      let buffer: TransactionItem[] = [];
      const sub = source.subscribe({
        next: (item) => {
          buffer.push(item);
          if (buffer.length >= chunkSize) {
            subscriber.next(buffer);
            buffer = [];
          }
        },
        error: (err) => subscriber.error(err),
        complete: () => {
          if (buffer.length) subscriber.next(buffer);
          subscriber.complete();
        },
      });
      return () => sub.unsubscribe();
    });
  }
}
