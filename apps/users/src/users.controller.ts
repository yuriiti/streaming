import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { PATTERN } from '@app/shared/messages';
import type { User } from '@app/shared/types';
import { UsersService } from './users.service';

@Controller()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @MessagePattern(PATTERN.USERS.GET_USER)
  getUser(@Payload() id: number): User | undefined {
    return this.usersService.getUser(id);
  }
}
