/**
 * Delete User Handler
 * 
 * Permanently deletes a user from the system
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DeleteUserCommand } from './delete-user.command';
import { UserOrmEntity } from '../../../../user/infrastructure/persistence/typeorm/entities/user.orm-entity';

@CommandHandler(DeleteUserCommand)
@Injectable()
export class DeleteUserHandler implements ICommandHandler<DeleteUserCommand> {
  private readonly logger = new Logger(DeleteUserHandler.name);

  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly userRepository: Repository<UserOrmEntity>,
  ) {}

  async execute(command: DeleteUserCommand): Promise<void> {
    const { userId } = command;

    try {
      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) {
        this.logger.warn(`User not found for deletion: ${userId}`);
        throw new NotFoundException(`User ${userId} not found`);
      }

      await this.userRepository.remove(user);
      this.logger.log(`Admin deleted user: ${userId} (${user.email})`);
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      this.logger.error(`Failed to delete user ${userId}`, error);
      throw error;
    }
  }
}
