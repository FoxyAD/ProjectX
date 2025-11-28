/**
 * Unban Creator Handler
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException } from '@nestjs/common';
import { UnbanCreatorCommand } from './unban-creator.command';
import { IUserRepository, USER_REPOSITORY } from '../../../domain/repositories/user.repository.interface';
import { UserId } from '../../../domain/value-objects/user-id.vo';
import { UserRole } from '../../../domain/value-objects/user-role.vo';

@CommandHandler(UnbanCreatorCommand)
export class UnbanCreatorHandler implements ICommandHandler<UnbanCreatorCommand, void> {
  private readonly logger = new Logger(UnbanCreatorHandler.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(command: UnbanCreatorCommand): Promise<void> {
    this.logger.log(`Unbanning creator: ${command.creatorId} | By: ${command.unbannedBy}`);

    const userId = UserId.fromString(command.creatorId);
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundException(`User with ID ${command.creatorId} not found`);
    }

    // Restore to CREATOR role
    user.updateRole(UserRole.creator());

    await this.userRepository.save(user);

    this.logger.log(`✅ Creator ${command.creatorId} unbanned (restored to CREATOR role)`);
  }
}
