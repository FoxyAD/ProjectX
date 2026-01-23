/**
 * Login User Command Handler
 * 
 * CQRS: Handles user authentication
 * - Verifies credentials
 * - Generates JWT tokens
 * - Returns access + refresh tokens
 * 
 * Reference: ADR-009 - JWT Two-Token System
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UnauthorizedException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginUserCommand } from './login-user.command';
import { IUserRepository, USER_REPOSITORY } from '../../../domain/repositories/user.repository.interface';
import { Email } from '../../../domain/value-objects/email.vo';

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
}

@CommandHandler(LoginUserCommand)
export class LoginUserHandler
  implements ICommandHandler<LoginUserCommand, LoginResponse>
{
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async execute(command: LoginUserCommand): Promise<LoginResponse> {
    const email = Email.create(command.email);

    // Find user
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user is banned
    if (user.isBanned()) {
      throw new UnauthorizedException('Account has been suspended. Contact support for assistance.');
    }

    // Verify password (domain logic)
    const isValidPassword = await user.verifyPassword(command.password);
    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate JWT tokens
    const payload = {
      sub: user.id.value,
      email: user.email.value,
      role: user.role.value,
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '15m', // 15 minutes
    });

    const refreshToken = this.jwtService.sign(
      { sub: user.id.value, type: 'refresh' },
      { expiresIn: '7d' }, // 7 days
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id.value,
        email: user.email.value,
        role: user.role.value,
      },
    };
  }
}
