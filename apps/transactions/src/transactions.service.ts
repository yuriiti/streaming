import { Injectable } from '@nestjs/common';
import type { User, TransactionResult } from '@app/shared/types';

@Injectable()
export class TransactionsService {
  create(user: User | undefined, amount: number): TransactionResult {
    if (!user) {
      return { ok: false, reason: 'USER_NOT_FOUND' } as const;
    }
    return { ok: true, userId: user.id, amount } as const;
  }
}
