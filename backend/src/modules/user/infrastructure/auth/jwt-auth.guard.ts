/**
 * JWT Auth Guard
 * 
 * Guard for protecting routes with JWT authentication
 * Conforms to ADR-009: JWT for Authentication
 * 
 * Usage:
 * @UseGuards(JwtAuthGuard)
 * async protectedRoute(@CurrentUser() user) {}
 * 
 * Reference: 02-ADR.md - ADR-009
 */

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
