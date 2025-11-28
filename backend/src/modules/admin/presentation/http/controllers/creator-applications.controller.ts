/**
 * Creator Applications Controller
 * 
 * Admin endpoint for managing creator applications
 */

import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtAuthGuard } from '@modules/user/infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '@shared/guards/roles.guard';
import { Roles } from '@shared/decorators/roles.decorator';
import { CreatorApplicationOrmEntity, ApplicationStatus } from '@modules/user/infrastructure/persistence/typeorm/entities/creator-application.orm-entity';
import { UserOrmEntity } from '@modules/user/infrastructure/persistence/typeorm/entities/user.orm-entity';
import { ApproveCreatorApplicationDto } from '../dto/approve-creator-application.dto';
import { RejectCreatorApplicationDto } from '../dto/reject-creator-application.dto';

@Controller('admin/creator-applications')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class CreatorApplicationsController {
  private readonly logger = new Logger(CreatorApplicationsController.name);

  constructor(
    @InjectRepository(CreatorApplicationOrmEntity)
    private readonly applicationRepository: Repository<CreatorApplicationOrmEntity>,
    @InjectRepository(UserOrmEntity)
    private readonly userRepository: Repository<UserOrmEntity>,
  ) {}

  @Get()
  async listApplications() {
    this.logger.log('Fetching all creator applications');
    const applications = await this.applicationRepository.find({
      relations: ['user'],
      order: { createdAt: 'DESC' as any },
    });
    
    return {
      success: true,
      count: applications.length,
      applications: applications.map(app => ({
        id: app.id,
        userId: app.userId,
        user: {
          id: app.user.id,
          email: app.user.email,
        },
        displayName: app.displayName,
        bio: app.bio,
        contentCategory: app.contentCategory,
        socialLinks: app.socialLinks,
        websiteUrl: app.websiteUrl,
        status: app.status,
        rejectionReason: app.rejectionReason,
        reviewedBy: app.reviewedBy,
        reviewedAt: app.reviewedAt,
        createdAt: app.createdAt,
      })),
    };
  }

  @Get('pending')
  async listPendingApplications() {
    this.logger.log('Fetching pending creator applications');
    const applications = await this.applicationRepository.find({
      where: { status: ApplicationStatus.PENDING },
      relations: ['user'],
      order: { createdAt: 'DESC' as any },
    });
    
    return {
      success: true,
      count: applications.length,
      applications: applications.map(app => ({
        id: app.id,
        userId: app.userId,
        user: {
          id: app.user.id,
          email: app.user.email,
        },
        displayName: app.displayName,
        bio: app.bio,
        contentCategory: app.contentCategory,
        socialLinks: app.socialLinks,
        websiteUrl: app.websiteUrl,
        createdAt: app.createdAt,
      })),
    };
  }

  @Post(':id/approve')
  async approveApplication(
    @Param('id') id: string,
    @Body() body: ApproveCreatorApplicationDto,
  ) {
    this.logger.log(`Approving creator application: ${id}`);

    try {
      // Get application
      const application = await this.applicationRepository.findOne({
        where: { id },
        relations: ['user'],
      });
      if (!application) {
        throw new HttpException('Application not found', HttpStatus.NOT_FOUND);
      }

      if (application.status !== ApplicationStatus.PENDING) {
        throw new HttpException('Application already reviewed', HttpStatus.BAD_REQUEST);
      }

      // Update user role to CREATOR
      await this.userRepository.update({ id: application.userId }, { role: 'CREATOR' });

      // Mark application as approved
      await this.applicationRepository.update(id, {
        status: ApplicationStatus.APPROVED,
        reviewedBy: body.adminId,
        reviewedAt: new Date(),
      });

      this.logger.log(`✅ Application approved: ${id}, User ${application.userId} is now CREATOR`);

      return {
        success: true,
        message: 'Creator application approved successfully',
      };
    } catch (error: any) {
      this.logger.error(`Failed to approve application: ${error.message}`, error.stack);
      throw error;
    }
  }

  @Post(':id/reject')
  async rejectApplication(
    @Param('id') id: string,
    @Body() body: RejectCreatorApplicationDto,
  ) {
    this.logger.log(`Rejecting creator application: ${id}`);

    try {
      // Get application
      const application = await this.applicationRepository.findOne({
        where: { id },
        relations: ['user'],
      });
      if (!application) {
        throw new HttpException('Application not found', HttpStatus.NOT_FOUND);
      }

      if (application.status !== ApplicationStatus.PENDING) {
        throw new HttpException('Application already reviewed', HttpStatus.BAD_REQUEST);
      }

      // Mark application as rejected
      await this.applicationRepository.update(id, {
        status: ApplicationStatus.REJECTED,
        reviewedBy: body.adminId,
        reviewedAt: new Date(),
        rejectionReason: body.reason,
      });

      this.logger.log(`❌ Application rejected: ${id}`);

      return {
        success: true,
        message: 'Creator application rejected',
      };
    } catch (error: any) {
      this.logger.error(`Failed to reject application: ${error.message}`, error.stack);
      throw error;
    }
  }
}
