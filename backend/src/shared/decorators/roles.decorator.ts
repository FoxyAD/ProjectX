/**
 * Roles Decorator
 * 
 * Marks routes with required roles for access
 * Used in conjunction with RolesGuard
 * 
 * Usage:
 * @Roles('ADMIN', 'MODERATOR')
 * @UseGuards(JwtAuthGuard, RolesGuard)
 * async adminRoute() {}
 * 
 * Reference: SECURITY_PLAN.md - Role-Based Access Control
 */

import { SetMetadata } from '@nestjs/common';

export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
