export const PATTERN = {
  USERS: {
    GET_USER: { cmd: 'get_user' } as const,
  },
  TRANSACTIONS: {
    MAKE: { cmd: 'make_transaction' } as const,
    GET: { cmd: 'get_transactions' } as const,
  },
} as const;
