import { Injectable } from '@nestjs/common';
import type { User } from '@app/shared';

@Injectable()
export class UsersService {
  private users: User[] = [
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' },
  ];

  getUser(id: number): User | undefined {
    return this.users.find((u) => u.id === Number(id));
  }
}
