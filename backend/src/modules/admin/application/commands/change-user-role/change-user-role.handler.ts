/**
 * Change User Role Handler
 * 
 * Updates a user's role in the system
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChangeUserRoleCommand } from './change-user-role.command';
import { UserOrmEntity } from '../../../../user/infrastructure/persistence/typeorm/entities/user.orm-entity';

@CommandHandler(ChangeUserRoleCommand)
@Injectable()
export class ChangeUserRoleHandler implements ICommandHandler<ChangeUserRoleCommand> {
  private readonly logger = new Logger(ChangeUserRoleHandler.name);

  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly userRepository: Repository<UserOrmEntity>,
  ) {}

  async execute(command: ChangeUserRoleCommand): Promise<void> {
    const { userId, newRole } = command;

    try {
      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) {
        this.logger.warn(`User not found for role change: ${userId}`);
        throw new NotFoundException(`User ${userId} not found`);
      }

      const oldRole = user.role;
      user.role = newRole;
      user.updatedAt = new Date();
      await this.userRepository.save(user);
      this.logger.log(`Admin changed user ${userId} role: ${oldRole} → ${newRole}`);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to change role for user ${userId}`, error);
      throw error;
    }
  }
}
