/**
 * Admin Guard
 * 
 * Security: Ensures only ADMIN role can access admin endpoints
 * 
 * Reference: SECURITY_PLAN.md - Role-Based Access Control
 */

import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    if (user.role !== 'ADMIN') {
      throw new ForbiddenException('Access denied. Admin role required.');
    }

    return true;
  }
}
