/**
 * Category Controller
 * 
 * REST API endpoints for categories
 * Per SECURITY_PLAN.md:
 * - Admin routes protected with RolesGuard (line 119)
 * - Rate limiting applied (line 67-70)
 * - Logging for admin actions (line 103-106)
 */

import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus, UseGuards, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { QueryBus, CommandBus } from '@nestjs/cqrs';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard, RolesGuard } from '../../../../../shared/guards';
import { Roles } from '../../../../../shared/decorators/roles.decorator';
import { SearchVideosQuery } from '../../../../video/application/queries/search-videos.query';
import { CreateCategoryDto } from '../dto/create-category.dto';
import { UpdateCategoryDto } from '../dto/update-category.dto';
import { CreateCategoryCommand } from '../../../application/commands/create-category/create-category.command';
import { GetAllCategoriesQuery } from '../../../application/queries/get-all-categories/get-all-categories.query';
import { GetActiveCategoriesQuery } from '../../../application/queries/get-active-categories/get-active-categories.query';
import { GetCategoryBySlugQuery } from '../../../application/queries/get-category-by-slug/get-category-by-slug.query';
import { UpdateCategoryCommand } from '../../../application/commands/update-category/update-category.command';
import { DeleteCategoryCommand } from '../../../application/commands/delete-category/delete-category.command';

@ApiTags('categories')
@Controller('categories')
export class CategoryController {
  private readonly logger = new Logger(CategoryController.name);
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard) // SECURITY_PLAN.md line 119
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60000 } }) // SECURITY_PLAN.md line 70
  @ApiOperation({ summary: 'Create category (Admin only)' })
  async create(@Body() dto: CreateCategoryDto) {
    this.logger.log(`[ADMIN ACTION] Creating category: ${dto.name}`);
    
    const result = await this.commandBus.execute(
      new CreateCategoryCommand(dto.name, dto.description),
    );
    
    this.logger.log(`[ADMIN ACTION] Category created: ${dto.name}`);
    return result;
  }

  @Get()
  @ApiOperation({ summary: 'Get all categories' })
  async findAll() {
    return await this.queryBus.execute(new GetAllCategoriesQuery());
  }

  @Get('active')
  @ApiOperation({ summary: 'Get active categories' })
  async findActive() {
    return await this.queryBus.execute(new GetActiveCategoriesQuery());
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get category by slug' })
  async findBySlug(@Param('slug') slug: string) {
    return await this.queryBus.execute(new GetCategoryBySlugQuery(slug));
  }

  @Get(':slug/videos')
  @ApiOperation({ summary: 'Get videos by category slug' })
  async findVideosBySlug(
    @Param('slug') slug: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    // Get category first to retrieve ID
    // This is necessary because SearchVideosQuery needs category ID not slug
    const category = await this.queryBus.execute(new GetCategoryBySlugQuery(slug));

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = Math.min(parseInt(limit, 10) || 20, 100);

    const query = new SearchVideosQuery(
      '',
      category.id,  // Pass category ID
      undefined, // tagIds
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

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard) // SECURITY_PLAN.md line 119
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @ApiOperation({ summary: 'Update category (Admin only)' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    this.logger.log(`[ADMIN ACTION] Updating category ID: ${id}`);
    
    const result = await this.commandBus.execute(
      new UpdateCategoryCommand(id, dto.name, dto.description, dto.isActive),
    );
    
    this.logger.log(`[ADMIN ACTION] Category ${id} updated successfully`);
    return result;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard) // SECURITY_PLAN.md line 119
  @Roles('ADMIN')
  @ApiBearerAuth()
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete category (Admin only)' })
  async delete(@Param('id') id: string) {
    this.logger.warn(`[ADMIN ACTION] Deleting category ID: ${id}`);
    await this.commandBus.execute(new DeleteCategoryCommand(id));
    this.logger.log(`[ADMIN ACTION] Category ${id} deleted successfully`);
  }
}
