/**
 * Get All Users Handler
 * 
 * Returns paginated list of all users with their details
 */

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GetAllUsersQuery } from './get-all-users.query';
import { UserOrmEntity } from '../../../../user/infrastructure/persistence/typeorm/entities/user.orm-entity';

export interface UserListItem {
  id: string;
  email: string;
  username: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface GetAllUsersResult {
  users: UserListItem[];
  total: number;
  limit: number;
  offset: number;
}

@QueryHandler(GetAllUsersQuery)
@Injectable()
export class GetAllUsersHandler implements IQueryHandler<GetAllUsersQuery> {
  private readonly logger = new Logger(GetAllUsersHandler.name);

  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly userRepository: Repository<UserOrmEntity>,
  ) {}

  async execute(query: GetAllUsersQuery): Promise<GetAllUsersResult> {
    try {
      const [users, total] = await this.userRepository.findAndCount({
        take: query.limit,
        skip: query.offset,
        order: {
          createdAt: 'DESC',
        },
      });

      this.logger.log(`Admin retrieved ${total} users (page ${query.offset / query.limit + 1})`);

      return {
        users: users.map((user: UserOrmEntity) => ({
          id: user.id,
          email: user.email,
          username: user.username || user.email.split('@')[0],
          role: user.role,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        })),
        total,
        limit: query.limit,
        offset: query.offset,
      };
    } catch (error) {
      this.logger.error('Failed to retrieve users', error);
      throw error;
    }
  }
}
