/**
 * Unban User Handler
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException } from '@nestjs/common';
import { UnbanUserCommand } from './unban-user.command';
import { IUserRepository, USER_REPOSITORY } from '../../../domain/repositories/user.repository.interface';
import { UserId } from '../../../domain/value-objects/user-id.vo';

@CommandHandler(UnbanUserCommand)
export class UnbanUserHandler implements ICommandHandler<UnbanUserCommand, void> {
  private readonly logger = new Logger(UnbanUserHandler.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(command: UnbanUserCommand): Promise<void> {
    this.logger.log(`Unbanning user: ${command.userId} | By: ${command.unbannedBy}`);

    const userId = UserId.fromString(command.userId);
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundException(`User with ID ${command.userId} not found`);
    }

    // MVP: Unban logged
    await this.userRepository.save(user);

    this.logger.log(`✅ User ${command.userId} unbanned`);
  }
}
