/**
 * Tag Controller
 * 
 * REST API endpoints for tags
 * Per SECURITY_PLAN.md:
 * - Admin routes protected with RolesGuard (line 119)
 * - Rate limiting applied (line 67-70)
 * - Logging for admin actions (line 103-106)
 */

import { Controller, Get, Post, Delete, Body, Param, Query, HttpCode, HttpStatus, UseGuards, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { QueryBus, CommandBus } from '@nestjs/cqrs';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard, RolesGuard } from '../../../../../shared/guards';
import { Roles } from '../../../../../shared/decorators/roles.decorator';
import { SearchVideosQuery } from '../../../../video/application/queries/search-videos.query';
import { CreateTagDto } from '../dto/create-tag.dto';
import { CreateTagCommand } from '../../../application/commands/create-tag/create-tag.command';
import { GetAllTagsQuery } from '../../../application/queries/get-all-tags/get-all-tags.query';
import { GetTagBySlugQuery } from '../../../application/queries/get-tag-by-slug/get-tag-by-slug.query';
import { DeleteTagCommand } from '../../../application/commands/delete-tag/delete-tag.command';

@ApiTags('tags')
@Controller('tags')
export class TagController {
  private readonly logger = new Logger(TagController.name);
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard) // SECURITY_PLAN.md line 119
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60000 } }) // SECURITY_PLAN.md line 70
  @ApiOperation({ summary: 'Create tag (Admin only)' })
  async create(@Body() dto: CreateTagDto) {
    this.logger.log(`[ADMIN ACTION] Creating tag: ${dto.name}`);
    
    const result = await this.commandBus.execute(new CreateTagCommand(dto.name));
    
    this.logger.log(`[ADMIN ACTION] Tag created: ${dto.name}`);
    return result;
  }

  @Get()
  @ApiOperation({ summary: 'Get all tags' })
  async findAll() {
    return await this.queryBus.execute(new GetAllTagsQuery());
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get tag by slug' })
  async findBySlug(@Param('slug') slug: string) {
    return await this.queryBus.execute(new GetTagBySlugQuery(slug));
  }

  @Get(':slug/videos')
  @ApiOperation({ summary: 'Get videos by tag slug' })
  async findVideosBySlug(
    @Param('slug') slug: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    // Get tag first to validate it exists
    const tag = await this.queryBus.execute(new GetTagBySlugQuery(slug));

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = Math.min(parseInt(limit, 10) || 20, 100);

    const query = new SearchVideosQuery(
      '',
      undefined, // categoryId
      [tag.slug], // tagIds
      'ready', // status
      undefined, // resolution
      undefined, // minDuration
      undefined, // maxDuration
      undefined, // uploadedAfter
      undefined, // sortBy
      undefined, // sortOrder
      pageNum,
      limitNum,
    );
    
    return await this.queryBus.execute(query);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard) // SECURITY_PLAN.md line 119
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete tag (Admin only)' })
  async delete(@Param('id') id: string) {
    this.logger.warn(`[ADMIN ACTION] Deleting tag ID: ${id}`);
    await this.commandBus.execute(new DeleteTagCommand(id));
    this.logger.log(`[ADMIN ACTION] Tag ${id} deleted successfully`);
  }
}
