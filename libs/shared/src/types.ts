export type User = { id: number; name: string };
export type MakeTransactionPayload = { userId: number; amount: number };
export type TransactionResult =
  | { ok: true; userId: number; amount: number }
  | { ok: false; reason: 'USER_NOT_FOUND' };

export type TransactionItem = { id: number; userId: number; amount: number };
