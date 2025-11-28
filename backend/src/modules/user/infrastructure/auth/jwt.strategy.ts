/**
 * JWT Strategy
 * 
 * Passport JWT Strategy for token validation
 * Conforms to ADR-009: JWT for Authentication
 * 
 * Reference: 02-ADR.md - ADR-009 Implementation
 */

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

export interface JwtPayload {
  sub: string;  // User ID
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET') || 'dev-secret-key-change-in-production',
    });
  }

  /**
   * Validate JWT payload and return user object
   * This object will be attached to request.user
   */
  async validate(payload: JwtPayload) {
    if (!payload.sub) {
      throw new UnauthorizedException('Invalid token payload');
    }

    // Return user object (attached to request.user by Passport)
    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  }
}
