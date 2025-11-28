/**
 * CurrentUser Decorator
 * 
 * Extracts authenticated user from request
 * Conforms to ADR-009: JWT for Authentication
 * 
 * Usage:
 * @Get('profile')
 * @UseGuards(JwtAuthGuard)
 * async getProfile(@CurrentUser() user) {
 *   // user = { userId, email, role }
 * }
 * 
 * Reference: 02-ADR.md - ADR-009
 */

import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface CurrentUserData {
  userId: string;
  email: string;
  role: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CurrentUserData => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
