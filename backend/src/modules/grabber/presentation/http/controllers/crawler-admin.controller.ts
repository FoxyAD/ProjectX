/**
 * Crawler Admin Controller
 * 
 * Admin endpoints for managing crawler configs
 * Reference: SECURITY_PLAN.md - Admin-only routes
 */

import { Controller, Post, Get, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../../../../../shared/guards';
import { RolesGuard } from '../../../../../shared/guards';
import { Roles } from '../../../../../shared/decorators';
import { RunAutoGrabberCommand } from '../../../application/commands/run-auto-grabber/run-auto-grabber.command';
import { CreateCrawlerConfigDto } from '../dto/create-crawler-config.dto';
import { CreateCrawlerConfigCommand } from '../../../application/commands/create-crawler-config/create-crawler-config.command';
import { GetAllCrawlerConfigsQuery } from '../../../application/queries/get-all-crawler-configs/get-all-crawler-configs.query';
import { GetCrawlerConfigByIdQuery } from '../../../application/queries/get-crawler-config-by-id/get-crawler-config-by-id.query';
import { PauseCrawlerConfigCommand } from '../../../application/commands/pause-crawler-config/pause-crawler-config.command';
import { ResumeCrawlerConfigCommand } from '../../../application/commands/resume-crawler-config/resume-crawler-config.command';
import { DeleteCrawlerConfigCommand } from '../../../application/commands/delete-crawler-config/delete-crawler-config.command';

@ApiTags('admin/crawler')
@Controller('admin/crawler')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@ApiBearerAuth()
@Throttle({ default: { limit: 20, ttl: 60000 } }) 
export class CrawlerAdminController {
  // Logger, HttpException, HttpStatus removed - not used
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('configs')
  @ApiOperation({ summary: 'Create crawler config' })
  async createConfig(@Body() dto: CreateCrawlerConfigDto) {
    return await this.commandBus.execute(
      new CreateCrawlerConfigCommand(
        dto.site,
        dto.categoryUrl,
        dto.maxVideosPerRun || 50,
        dto.cronSchedule || '0 */6 * * *',
        dto.localCategoryId,
      ),
    );
  }

  @Get('configs')
  @ApiOperation({ summary: 'List all crawler configs' })
  async listConfigs() {
    return await this.queryBus.execute(new GetAllCrawlerConfigsQuery());
  }

  @Get('configs/:id')
  @ApiOperation({ summary: 'Get crawler config by ID' })
  async getConfig(@Param('id') id: string) {
    return await this.queryBus.execute(new GetCrawlerConfigByIdQuery(id));
  }

  @Put('configs/:id/pause')
  @ApiOperation({ summary: 'Pause crawler config' })
  async pauseConfig(@Param('id') id: string) {
    return await this.commandBus.execute(new PauseCrawlerConfigCommand(id));
  }

  @Put('configs/:id/resume')
  @ApiOperation({ summary: 'Resume crawler config' })
  async resumeConfig(@Param('id') id: string) {
    return await this.commandBus.execute(new ResumeCrawlerConfigCommand(id));
  }

  @Delete('configs/:id')
  @ApiOperation({ summary: 'Delete crawler config' })
  async deleteConfig(@Param('id') id: string) {
    return await this.commandBus.execute(new DeleteCrawlerConfigCommand(id));
  }

  @Post('configs/:id/trigger')
  @ApiOperation({ summary: 'Manually trigger crawler' })
  @Throttle({ default: { limit: 3, ttl: 60000 } }) // More restrictive: 3 triggers per minute
  async triggerCrawler(@Param('id') id: string) {
    await this.commandBus.execute(new RunAutoGrabberCommand(id));

    return { message: 'Crawler triggered successfully' };
  }
}
