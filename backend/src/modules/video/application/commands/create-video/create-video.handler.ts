/**
 * Create Video Command Handler
 * 
 * CQRS: Handles video creation
 * - Uses domain entities
 * - Calls repository
 * - Domain events published automatically by repository
 * 
 * Reference: INDEX.md Section 5 - CQRS Command Handler
 * Reference: ADR-011 - CQRS, Write Side
 */

import { CommandHandler, ICommandHandler, CommandBus } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { CreateVideoCommand } from './create-video.command';
import { IVideoRepository, VIDEO_REPOSITORY } from '../../../domain/repositories/video.repository.interface';
import { Video } from '../../../domain/entities/video.entity';

@CommandHandler(CreateVideoCommand)
export class CreateVideoHandler
  implements ICommandHandler<CreateVideoCommand, string>
{
  private readonly logger = new Logger(CreateVideoHandler.name);

  constructor(
    @Inject(VIDEO_REPOSITORY) private readonly videoRepository: IVideoRepository,
    private readonly commandBus: CommandBus,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  async execute(command: CreateVideoCommand): Promise<string> {
    // Create Video aggregate
    const video = Video.create(
      command.title,
      command.description,
      command.uploadedBy,
    );

    // Persist
    await this.videoRepository.save(video);

    this.logger.log(`Video created: ${video.id.value}`);

    // Save tags association if provided
    if (command.tagIds && command.tagIds.length > 0) {
      try {
        const values = command.tagIds.map(tagId => `('${video.id.value}', '${tagId}')`).join(', ');
        await this.dataSource.query(
          `INSERT INTO video_tags ("videoId", "tagId") VALUES ${values} ON CONFLICT ("videoId", "tagId") DO NOTHING`
        );
        this.logger.log(`✅ ${command.tagIds.length} tags associated with video ${video.id.value}`);
      } catch (error: any) {
        this.logger.warn(`⚠️  Failed to associate tags: ${error.message}`);
      }
    }
    
    // If file path provided, check for duplicates then trigger transcoding
    if (command.filePath) {
      this.logger.log(`Video ${video.id.value} uploaded from ${command.filePath}`);
      
      // Check for duplicates
      try {
        const { CheckDuplicateQuery } = await import('../../queries/check-duplicate/check-duplicate.query');
        const queryBus = this.commandBus as any; // Access queryBus through commandBus
        
        const duplicateResult = await queryBus.execute(new CheckDuplicateQuery(command.filePath));
        
        if (duplicateResult.isDuplicate) {
          this.logger.warn(`⚠️ Duplicate detected! Existing video: ${duplicateResult.existingVideoId}`);
          // For now, continue anyway - in production you'd want to handle this
        } else {
          this.logger.log(`✅ No duplicates found, proceeding with upload`);
        }
      } catch (error) {
        this.logger.warn(`Duplicate check failed, continuing anyway: ${error}`);
      }
      
      // Trigger transcode job
      try {
        const { CreateTranscodeJobCommand } = await import('../../../../transcoder/application/commands/create-transcode-job/create-transcode-job.command');
        const outputDir = `./storage/transcoded/${video.id.value}`;
        const transcodeCommand = new CreateTranscodeJobCommand(
          video.id.value,
          command.filePath,
          outputDir,
        );
        
        await this.commandBus.execute(transcodeCommand);
        this.logger.log(`✅ Transcode job created for video ${video.id.value}`);
      } catch (error) {
        this.logger.error(`❌ Failed to trigger transcode: ${error}`);
      }
    }
    
    return video.id.value;
  }
}
