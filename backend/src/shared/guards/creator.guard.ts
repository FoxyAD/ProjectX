/**
 * Creator Guard
 * 
 * Security: Ensures only CREATOR or ADMIN roles can access creator endpoints
 * 
 * Reference: SECURITY_PLAN.md - Role-Based Access Control
 */

import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class CreatorGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    if (user.role !== 'CREATOR' && user.role !== 'ADMIN') {
      throw new ForbiddenException('Access denied. Creator or Admin role required.');
    }

    return true;
  }
}
