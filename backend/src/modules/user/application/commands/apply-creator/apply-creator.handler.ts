/**
 * Apply Creator Handler
 * 
 * CQRS: Handles creator application submissions
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ApplyCreatorCommand } from './apply-creator.command';
import { IUserRepository, USER_REPOSITORY } from '../../../domain/repositories/user.repository.interface';
import { UserId } from '../../../domain/value-objects/user-id.vo';
import { CreatorApplicationRepository } from '../../../infrastructure/persistence/typeorm/repositories/creator-application.repository';

@CommandHandler(ApplyCreatorCommand)
export class ApplyCreatorHandler implements ICommandHandler<ApplyCreatorCommand> {
  private readonly logger = new Logger(ApplyCreatorHandler.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly applicationRepository: CreatorApplicationRepository,
  ) {}

  async execute(command: ApplyCreatorCommand): Promise<{ message: string; applicationId: string }> {
    this.logger.log(`Processing creator application for user: ${command.userId}`);

    try {
      // 1. Find user
      const userId = UserId.fromString(command.userId);
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }

      // 2. Check if already a creator or has pending application
      if (user.role.value === 'CREATOR') {
        throw new HttpException('User is already a creator', HttpStatus.BAD_REQUEST);
      }

      // 3. Check for existing pending application
      const existingApplication = await this.applicationRepository.findPendingByUserId(command.userId);
      if (existingApplication) {
        throw new HttpException('You already have a pending creator application', HttpStatus.BAD_REQUEST);
      }

      // 4. Save application to database
      const application = await this.applicationRepository.create({
        userId: command.userId,
        displayName: command.displayName,
        bio: command.bio,
        contentCategory: command.contentCategory,
        socialLinks: command.socialLinks,
        websiteUrl: command.websiteUrl,
      });

      // 5. Log the application
      this.logger.log(`Creator application submitted by ${user.email.value}`);
      this.logger.log(`Display Name: ${command.displayName}`);
      this.logger.log(`Category: ${command.contentCategory}`);
      this.logger.log(`Application ID: ${application.id}`);

      // TODO: Send notification to admins
      // TODO: Send confirmation email to user

      this.logger.log(`✅ Creator application created: ${application.id}`);

      return {
        message: 'Creator application submitted successfully. You will be notified once reviewed.',
        applicationId: application.id,
      };
    } catch (error: any) {
      this.logger.error(`Failed to process creator application: ${error.message}`, error.stack);
      throw error;
    }
  }
}
