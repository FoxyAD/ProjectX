/**
 * Auth Controller
 * 
 * Presentation Layer: HTTP endpoints for authentication
 * - POST /auth/register
 * - POST /auth/login
 * - POST /auth/logout
 * - POST /auth/refresh
 * - GET /auth/me
 * 
 * SECURITY: Tokens stored in httpOnly cookies per SECURITY_PLAN.md line 8
 * Reference: Clean Architecture - thin controllers, CQRS commands/queries
 */

import { Controller, Post, Get, Body, UseGuards, HttpStatus, HttpException, Logger, Res, Req } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Response, Request } from 'express';
import { RegisterUserDto } from '../dto/register-user.dto';
import { LoginUserDto } from '../dto/login-user.dto';
import { RegisterUserCommand } from '../../../application/commands/register-user/register-user.command';
import { LoginUserCommand } from '../../../application/commands/login-user/login-user.command';
import { GetUserByIdQuery } from '../../../application/queries/get-user-by-id/get-user-by-id.query';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';

// Cookie configuration per SECURITY_PLAN.md
const COOKIE_OPTIONS = {
  httpOnly: true,           // Prevents XSS attacks
  secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  sameSite: 'lax' as const, // CSRF protection
  path: '/',
  // Domain for cross-subdomain cookies (api.velled.com -> velled.com)
  domain: process.env.NODE_ENV === 'production' ? '.velled.com' : undefined,
};

const ACCESS_TOKEN_COOKIE = 'accessToken';
const REFRESH_TOKEN_COOKIE = 'refreshToken';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 900000 } }) // 5 attempts per 15 minutes per SECURITY_PLAN.md line 68
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User successfully registered' })
  @ApiResponse({ status: 409, description: 'Email already registered' })
  @ApiResponse({ status: 429, description: 'Too many registration attempts' })
  async register(@Body() dto: RegisterUserDto) {
    try {
      this.logger.log(`🔐 Registration attempt for email: ${dto.email}`);
      
      const userId = await this.commandBus.execute(
        new RegisterUserCommand(dto.email, dto.password, dto.role),
      );

      this.logger.log(`✅ User registered successfully | ID: ${userId} | Email: ${dto.email}`);
      
      return {
        id: userId,
        message: 'User registered successfully',
      };
    } catch (error: any) {
      // User-friendly error messages per CODING_STANDARDS.md section "ERROR HANDLING"
      if (error.message?.includes('already exists') || error.message?.includes('duplicate')) {
        this.logger.warn(`⚠️  Registration failed - Email already exists: ${dto.email}`);
        throw new HttpException('Email address is already registered', HttpStatus.CONFLICT);
      }
      this.logger.error(`❌ Registration failed for ${dto.email}: ${error.message}`);
      throw new HttpException(
        error.message || 'Registration failed. Please try again.',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 900000 } }) // 5 attempts per 15 minutes per SECURITY_PLAN.md line 68
  @ApiOperation({ summary: 'Login user' })
  @ApiResponse({ status: 200, description: 'User successfully authenticated' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @ApiResponse({ status: 429, description: 'Too many login attempts' })
  async login(
    @Body() dto: LoginUserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      this.logger.log(`🔐 Login attempt for email: ${dto.email}`);
      
      const result = await this.commandBus.execute(
        new LoginUserCommand(dto.email, dto.password),
      );

      this.logger.log(`✅ Login successful | Email: ${dto.email}`);
      
      // Set tokens in httpOnly cookies per SECURITY_PLAN.md line 8
      res.cookie(ACCESS_TOKEN_COOKIE, result.accessToken, {
        ...COOKIE_OPTIONS,
        maxAge: 15 * 60 * 1000, // 15 minutes
      });
      
      res.cookie(REFRESH_TOKEN_COOKIE, result.refreshToken, {
        ...COOKIE_OPTIONS,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });
      
      // Return user info without tokens (tokens are in cookies)
      return {
        user: result.user,
        message: 'Login successful',
      };
    } catch (error: any) {
      // Security: Generic error message to prevent user enumeration per SECURITY_PLAN.md
      this.logger.warn(`⚠️  Failed login attempt for email: ${dto.email} | Reason: ${error.message}`);
      throw new HttpException(
        'Invalid email or password',
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  @Post('logout')
  @ApiOperation({ summary: 'Logout user' })
  @ApiResponse({ status: 200, description: 'User successfully logged out' })
  async logout(@Res({ passthrough: true }) res: Response) {
    // Clear httpOnly cookies
    res.clearCookie(ACCESS_TOKEN_COOKIE, COOKIE_OPTIONS);
    res.clearCookie(REFRESH_TOKEN_COOKIE, COOKIE_OPTIONS);
    
    this.logger.log('🔓 User logged out');
    
    return { message: 'Logged out successfully' };
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) _res: Response,
  ) {
    const refreshToken = req.cookies?.[REFRESH_TOKEN_COOKIE];
    
    if (!refreshToken) {
      throw new HttpException('No refresh token provided', HttpStatus.UNAUTHORIZED);
    }
    
    // TODO: Implement refresh token validation and new token generation
    // For now, this is a placeholder - will be implemented with RefreshTokenCommand
    this.logger.warn('⚠️ Token refresh not yet implemented');
    throw new HttpException('Refresh token endpoint not yet implemented', HttpStatus.NOT_IMPLEMENTED);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProfile(@CurrentUser() user: CurrentUserData) {
    try {
      // Extract user ID from JWT token (provided by JwtStrategy)
      const query = new GetUserByIdQuery(user.userId);
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        'Failed to retrieve user profile',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
