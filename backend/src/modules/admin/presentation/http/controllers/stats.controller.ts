/**
 * Stats Controller
 * 
 * REFACTORED: Now uses CQRS pattern (QueryBus)
 * Conforms to CODING_STANDARDS.md - Clean Architecture
 */

import { Controller, Get, UseGuards, HttpException, HttpStatus } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard, RolesGuard } from '../../../../../shared/guards';
import { Roles } from '../../../../../shared/decorators';
import { GetDashboardStatsQuery } from '../../../application/queries/get-dashboard-stats/get-dashboard-stats.query';

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
@Throttle({ default: { limit: 60, ttl: 60000 } }) // SECURITY_PLAN.md line 70
export class StatsController {
  // Logger removed - not used
  constructor(private readonly queryBus: QueryBus) {}

  @Get('stats')
  @Roles('ADMIN')
  @ApiBearerAuth()
  async getStats() {
    try {
      // CQRS Pattern: Use existing GetDashboardStatsQuery
      // Business logic moved to Handler per CODING_STANDARDS.md
      const query = new GetDashboardStatsQuery();
      return await this.queryBus.execute(query);
    } catch (error: any) {
      throw new HttpException(
        'Failed to fetch statistics',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
