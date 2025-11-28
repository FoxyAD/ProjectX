/**
 * Get User By ID Query Handler
 * 
 * CQRS: Read-only handler
 * - Uses repository for read
 * - No domain logic
 * - Returns DTO
 * 
 * Reference: ADR-011 - CQRS, Read Side optimization
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { NotFoundException, Inject } from '@nestjs/common';
import { GetUserByIdQuery } from './get-user-by-id.query';
import { UserDto } from './user.dto';
import { IUserRepository, USER_REPOSITORY } from '../../../domain/repositories/user.repository.interface';
import { UserId } from '../../../domain/value-objects/user-id.vo';

@QueryHandler(GetUserByIdQuery)
export class GetUserByIdHandler
  implements IQueryHandler<GetUserByIdQuery, UserDto>
{
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
  ) {}

  async execute(query: GetUserByIdQuery): Promise<UserDto> {
    const userId = UserId.fromString(query.userId);
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundException(`User with ID ${query.userId} not found`);
    }

    // Map domain entity to DTO
    return {
      id: user.id.value,
      email: user.email.value,
      role: user.role.value,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
