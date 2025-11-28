/**
 * Register User Command Handler
 * 
 * CQRS: Handles user registration
 * - Validates business rules
 * - Uses domain entities
 * - Calls repository
 * - Domain events published automatically by repository
 * 
 * Reference: ADR-011 - CQRS, Write Side
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ConflictException, Inject, Logger } from '@nestjs/common';
import { RegisterUserCommand } from './register-user.command';
import { IUserRepository, USER_REPOSITORY } from '../../../domain/repositories/user.repository.interface';
import { User } from '../../../domain/entities/user.entity';
import { Email } from '../../../domain/value-objects/email.vo';
import { UserRole } from '../../../domain/value-objects/user-role.vo';

@CommandHandler(RegisterUserCommand)
export class RegisterUserHandler
  implements ICommandHandler<RegisterUserCommand, string>
{
  private readonly logger = new Logger(RegisterUserHandler.name);

  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
  ) {}

  async execute(command: RegisterUserCommand): Promise<string> {
    this.logger.log(`Registering new user: ${command.email}`);
    const email = Email.create(command.email);

    // Business rule: email must be unique
    const exists = await this.userRepository.existsByEmail(email);
    if (exists) {
      throw new ConflictException('Email already registered');
    }

    // Create user (domain logic)
    const role = command.role
      ? UserRole.fromString(command.role)
      : UserRole.user();

    const user = await User.create(command.email, command.password, role);

    // Save (repository will publish domain events)
    await this.userRepository.save(user);

    this.logger.log(`✅ User registered successfully: ${user.id.value}`);
    return user.id.value;
  }
}
