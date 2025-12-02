/**
 * JWT Strategy
 * 
 * Passport JWT Strategy for token validation
 * Conforms to ADR-009: JWT for Authentication
 * 
 * SECURITY: Extracts token from httpOnly cookie OR Authorization header
 * per SECURITY_PLAN.md line 8
 * 
 * Reference: 02-ADR.md - ADR-009 Implementation
 */

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

export interface JwtPayload {
  sub: string;  // User ID
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

/**
 * Extract JWT from httpOnly cookie first, then fall back to Authorization header
 * This allows both cookie-based auth (browser) and header-based auth (API clients)
 */
const extractJwtFromCookieOrHeader = (req: Request): string | null => {
  // First try to get from httpOnly cookie (secure, browser-based)
  if (req.cookies?.accessToken) {
    return req.cookies.accessToken;
  }
  
  // Fall back to Authorization header (for API clients, mobile apps)
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  
  return null;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: extractJwtFromCookieOrHeader,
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
