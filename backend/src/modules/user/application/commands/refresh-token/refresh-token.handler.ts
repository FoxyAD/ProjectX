/**
 * Refresh Token Command Handler
 *
 * CQRS: Handles token refresh
 * - Validates refresh token
 * - Generates new access + refresh tokens
 * - Returns new token pair
 *
 * Reference: ADR-009 - JWT Two-Token System
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UnauthorizedException, Inject, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RefreshTokenCommand } from './refresh-token.command';
import { IUserRepository, USER_REPOSITORY } from '../../../domain/repositories/user.repository.interface';
import { UserId } from '../../../domain/value-objects/user-id.vo';

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
}

interface RefreshTokenPayload {
  sub: string;
  type?: string;
  iat?: number;
  exp?: number;
}

@CommandHandler(RefreshTokenCommand)
export class RefreshTokenHandler
  implements ICommandHandler<RefreshTokenCommand, RefreshTokenResponse>
{
  private readonly logger = new Logger(RefreshTokenHandler.name);

  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async execute(command: RefreshTokenCommand): Promise<RefreshTokenResponse> {
    // Verify refresh token
    let payload: RefreshTokenPayload;
    try {
      payload = this.jwtService.verify<RefreshTokenPayload>(command.refreshToken);
    } catch {
      this.logger.warn('Invalid refresh token provided');
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Validate token type
    if (payload.type !== 'refresh') {
      this.logger.warn('Token is not a refresh token');
      throw new UnauthorizedException('Invalid token type');
    }

    // Get user from database using UserId Value Object
    const userId = UserId.fromString(payload.sub);
    const user = await this.userRepository.findById(userId);
    if (!user) {
      this.logger.warn(`User not found for refresh token: ${payload.sub}`);
      throw new UnauthorizedException('User not found');
    }

    // Check if user is banned
    if (user.isBanned()) {
      this.logger.warn(`Banned user attempted token refresh: ${user.email.value}`);
      throw new UnauthorizedException('Account has been suspended. Contact support for assistance.');
    }

    this.logger.log(`Token refresh successful for user: ${user.email.value}`);

    // Generate new tokens
    const newPayload = {
      sub: user.id.value,
      email: user.email.value,
      role: user.role.value,
    };

    const accessToken = this.jwtService.sign(newPayload, {
      expiresIn: '15m',
    });

    const refreshToken = this.jwtService.sign(
      { sub: user.id.value, type: 'refresh' },
      { expiresIn: '7d' },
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
