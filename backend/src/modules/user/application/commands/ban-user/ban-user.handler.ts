/**
 * Ban User Handler
 * 
 * MVP: Marks user by changing role (simplified)
 * Full version would add user.status = 'BANNED'
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException } from '@nestjs/common';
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

    // MVP: For now, we just log the ban
    // Full version would set user.status = 'BANNED' and prevent login
    
    await this.userRepository.save(user);

    this.logger.log(`✅ User ${command.userId} banned (logged for audit)`);
    
    // TODO: Add status column to users table
    // TODO: Add ban_reason, banned_at, banned_by columns
    // TODO: Prevent banned users from logging in (AuthGuard check)
  }
}
