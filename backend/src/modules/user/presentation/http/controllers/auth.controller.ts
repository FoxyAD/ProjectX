/**
 * Auth Controller
 * 
 * Presentation Layer: HTTP endpoints for authentication
 * - POST /auth/register
 * - POST /auth/login
 * - GET /auth/me
 * 
 * Reference: Clean Architecture - thin controllers, CQRS commands/queries
 */

import { Controller, Post, Get, Body, UseGuards, HttpStatus, HttpException, Logger } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { RegisterUserDto } from '../dto/register-user.dto';
import { LoginUserDto } from '../dto/login-user.dto';
import { RegisterUserCommand } from '../../../application/commands/register-user/register-user.command';
import { LoginUserCommand } from '../../../application/commands/login-user/login-user.command';
import { GetUserByIdQuery } from '../../../application/queries/get-user-by-id/get-user-by-id.query';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';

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
  async login(@Body() dto: LoginUserDto) {
    try {
      this.logger.log(`🔐 Login attempt for email: ${dto.email}`);
      
      const result = await this.commandBus.execute(
        new LoginUserCommand(dto.email, dto.password),
      );

      this.logger.log(`✅ Login successful | Email: ${dto.email}`);
      
      return result;
    } catch (error: any) {
      // Security: Generic error message to prevent user enumeration per SECURITY_PLAN.md
      this.logger.warn(`⚠️  Failed login attempt for email: ${dto.email} | Reason: ${error.message}`);
      throw new HttpException(
        'Invalid email or password',
        HttpStatus.UNAUTHORIZED,
      );
    }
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
