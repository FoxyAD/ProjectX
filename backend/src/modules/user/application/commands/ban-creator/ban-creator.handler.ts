/**
 * Ban Creator Handler
 * 
 * CQRS: Handles banning creators (changes role to USER)
 * Business logic per CODING_STANDARDS.md
 * 
 * Note: Full implementation would require additional DB columns
 * For MVP, we downgrade creator to USER role
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { BanCreatorCommand } from './ban-creator.command';
import { IUserRepository, USER_REPOSITORY } from '../../../domain/repositories/user.repository.interface';
import { UserId } from '../../../domain/value-objects/user-id.vo';
import { UserRole } from '../../../domain/value-objects/user-role.vo';

@CommandHandler(BanCreatorCommand)
export class BanCreatorHandler implements ICommandHandler<BanCreatorCommand, void> {
  private readonly logger = new Logger(BanCreatorHandler.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(command: BanCreatorCommand): Promise<void> {
    this.logger.log(`Banning creator: ${command.creatorId} | Reason: ${command.reason} | By: ${command.bannedBy}`);

    const userId = UserId.fromString(command.creatorId);
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new NotFoundException(`Creator with ID ${command.creatorId} not found`);
    }

    // Verify user is a creator
    if (user.role.value !== 'CREATOR') {
      throw new BadRequestException(`User ${command.creatorId} is not a creator`);
    }

    // MVP: Downgrade to USER role (ban implementation)
    // Full version would set user.status = 'BANNED'
    user.updateRole(UserRole.user());

    await this.userRepository.save(user);

    this.logger.log(`✅ Creator ${command.creatorId} banned successfully (downgraded to USER)`);
    
    // TODO: Add audit log entry
    // TODO: Notify creator via email
    // TODO: Hide all creator's videos
  }
}
