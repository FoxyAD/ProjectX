/**
 * Ban User Handler
 *
 * Bans a user, preventing them from logging in
 * Sets status to BANNED with reason and audit info
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { BanUserCommand } from './ban-user.command';
import { IUserRepository, USER_REPOSITORY } from '../../../domain/repositories/user.repository.interface';
import { UserId } from '../../../domain/value-objects/user-id.vo';

@CommandHandler(BanUserCommand)
export class BanUserHandler implements ICommandHandler<BanUserCommand, void> {
  private readonly logger = new Logger(BanUserHandler.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(command: BanUserCommand): Promise<void> {
    this.logger.log(`Banning user: ${command.userId} | Reason: ${command.reason} | By: ${command.bannedBy}`);

    const userId = UserId.fromString(command.userId);
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundException(`User with ID ${command.userId} not found`);
    }

    // Check if user is already banned
    if (user.isBanned()) {
      throw new BadRequestException('User is already banned');
    }

    // Prevent banning admins
    if (user.role.value === 'ADMIN') {
      throw new BadRequestException('Cannot ban admin users');
    }

    // Ban the user using domain logic
    user.ban(command.reason, command.bannedBy);

    await this.userRepository.save(user);

    this.logger.log(`✅ User ${command.userId} banned successfully | Reason: ${command.reason}`);
  }
}
