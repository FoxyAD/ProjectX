/**
 * Admin User Controller
 * 
 * Per CODING_STANDARDS.md:
 * - Controllers in presentation layer
 * - Use CQRS (Commands/Queries via buses)
 * - DTOs with validation
 * 
 * Per SECURITY_PLAN.md:
 * - Requires ADMIN role (RolesGuard)
 * - Input validation with class-validator (DTOs)
 * - Logging all admin actions
 * - Rate limiting: 20 admin actions per minute
 */

import { Controller, Get, Post, Param, Body, UseGuards, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiProperty } from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Throttle } from '@nestjs/throttler';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { JwtAuthGuard, RolesGuard } from '../../../../../shared/guards';
import { Roles } from '../../../../../shared/decorators/roles.decorator';
import { CurrentUser, CurrentUserData } from '../../../../../shared/decorators';
import { BanCreatorCommand } from '../../../application/commands/ban-creator/ban-creator.command';
import { UnbanCreatorCommand } from '../../../application/commands/unban-creator/unban-creator.command';
import { BanUserCommand } from '../../../application/commands/ban-user/ban-user.command';
import { UnbanUserCommand } from '../../../application/commands/unban-user/unban-user.command';
import { GetUserByIdQuery } from '../../../application/queries/get-user-by-id/get-user-by-id.query';
import { GetCreatorVideosQuery } from '../../../application/queries/get-creator-videos/get-creator-videos.query';

/**
 * Ban DTO with validation
 * Per SECURITY_PLAN.md - Input validation on all endpoints
 */
class BanDto {
  @ApiProperty({ 
    description: 'Reason for banning user/creator',
    minLength: 10,
    example: 'Violation of community guidelines - spam content'
  })
  @IsNotEmpty({ message: 'Ban reason is required' })
  @IsString()
  @MinLength(10, { message: 'Ban reason must be at least 10 characters' })
  reason: string;
}

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@ApiBearerAuth()
@Throttle({ default: { limit: 20, ttl: 60000 } }) // 20 admin actions per minute (SECURITY_PLAN.md)
export class AdminUserController {
  private readonly logger = new Logger(AdminUserController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get('users/:id')
  @ApiOperation({ summary: 'Get user details by ID (admin only)' })
  async getUserById(@Param('id') userId: string) {
    this.logger.log(`[ADMIN] Fetching user details for ID: ${userId}`);
    
    const query = new GetUserByIdQuery(userId);
    const user = await this.queryBus.execute(query);
    
    if (!user) {
      this.logger.warn(`[ADMIN] User not found: ${userId}`);
      return { message: 'User not found' };
    }
    
    return user;
  }

  /**
   * Get Creator Videos
   * Per CODING_STANDARDS.md - Use CQRS QueryBus
   * Per SECURITY_PLAN.md - Logging admin actions
   */
  @Get('creators/:id/videos')
  @ApiOperation({ summary: 'Get creator videos (admin only)' })
  async getCreatorVideos(@Param('id') creatorId: string) {
    // SECURITY_PLAN.md: Logging - Admin actions
    this.logger.log(`[ADMIN ACTION] Fetching videos for creator: ${creatorId}`);
    
    // CODING_STANDARDS.md: Use CQRS QueryBus
    const query = new GetCreatorVideosQuery(creatorId);
    const result = await this.queryBus.execute(query);
    
    return result;
  }

  @Post('creators/:id/ban')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ban creator (admin only)' })
  async banCreator(
    @Param('id') creatorId: string,
    @Body() dto: BanDto,
    @CurrentUser() admin: CurrentUserData,
  ) {
    // SECURITY_PLAN.md: Logging - Admin actions
    this.logger.warn(`[ADMIN ACTION] User ${admin.userId} (${admin.email}) is banning creator ${creatorId}. Reason: ${dto.reason}`);
    
    const command = new BanCreatorCommand(creatorId, dto.reason, admin.userId);
    await this.commandBus.execute(command);
    
    this.logger.log(`[ADMIN ACTION] Creator ${creatorId} banned successfully by ${admin.userId}`);
    
    return {
      message: 'Creator banned successfully',
      creatorId,
    };
  }

  @Post('creators/:id/unban')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Unban creator (admin only)' })
  async unbanCreator(
    @Param('id') creatorId: string,
    @CurrentUser() admin: CurrentUserData,
  ) {
    // SECURITY_PLAN.md: Logging - Admin actions
    this.logger.warn(`[ADMIN ACTION] User ${admin.userId} (${admin.email}) is unbanning creator ${creatorId}`);
    
    const command = new UnbanCreatorCommand(creatorId, admin.userId);
    await this.commandBus.execute(command);
    
    this.logger.log(`[ADMIN ACTION] Creator ${creatorId} unbanned successfully by ${admin.userId}`);
    
    return {
      message: 'Creator unbanned successfully',
      creatorId,
    };
  }

  @Post('users/:id/ban')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Ban user (admin only)' })
  async banUser(
    @Param('id') userId: string,
    @Body() dto: BanDto,
    @CurrentUser() admin: CurrentUserData,
  ) {
    // SECURITY_PLAN.md: Logging - Admin actions
    this.logger.warn(`[ADMIN ACTION] User ${admin.userId} (${admin.email}) is banning user ${userId}. Reason: ${dto.reason}`);
    
    const command = new BanUserCommand(userId, dto.reason, admin.userId);
    await this.commandBus.execute(command);
    
    this.logger.log(`[ADMIN ACTION] User ${userId} banned successfully by ${admin.userId}`);
    
    return {
      message: 'User banned successfully',
      userId,
    };
  }

  @Post('users/:id/unban')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Unban user (admin only)' })
  async unbanUser(
    @Param('id') userId: string,
    @CurrentUser() admin: CurrentUserData,
  ) {
    // SECURITY_PLAN.md: Logging - Admin actions
    this.logger.warn(`[ADMIN ACTION] User ${admin.userId} (${admin.email}) is unbanning user ${userId}`);
    
    const command = new UnbanUserCommand(userId, admin.userId);
    await this.commandBus.execute(command);
    
    this.logger.log(`[ADMIN ACTION] User ${userId} unbanned successfully by ${admin.userId}`);
    
    return {
      message: 'User unbanned successfully',
      userId,
    };
  }
}
