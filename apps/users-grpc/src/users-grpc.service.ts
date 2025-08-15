import { Injectable } from '@nestjs/common';

type User = { id: number; name: string };

@Injectable()
export class UsersGrpcService {
  private users: User[] = [
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' },
  ];

  getUser(id: number): User | undefined {
    return this.users.find((u) => u.id === Number(id));
  }
}
