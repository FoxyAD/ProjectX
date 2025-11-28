/**
 * Moderator Guard
 * 
 * Security: Ensures only MODERATOR or ADMIN roles can access moderator endpoints
 * 
 * Reference: SECURITY_PLAN.md - Role-Based Access Control
 */

import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class ModeratorGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    if (user.role !== 'MODERATOR' && user.role !== 'ADMIN') {
      throw new ForbiddenException('Access denied. Moderator or Admin role required.');
    }

    return true;
  }
}
