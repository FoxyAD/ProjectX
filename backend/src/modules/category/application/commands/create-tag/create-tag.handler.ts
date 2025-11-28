/**
 * Create Tag Handler
 * 
 * CQRS: Handles tag creation with validation
 * Business logic belongs in Handler per CODING_STANDARDS.md
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, ConflictException, Logger } from '@nestjs/common';
import { CreateTagCommand } from './create-tag.command';
import { ITagRepository } from '../../../domain/repositories/tag.repository.interface';
import { Tag } from '../../../domain/entities/tag.entity';

@CommandHandler(CreateTagCommand)
export class CreateTagHandler implements ICommandHandler<CreateTagCommand, any> {
  private readonly logger = new Logger(CreateTagHandler.name);

  constructor(
    @Inject('ITagRepository')
    private readonly tagRepository: ITagRepository,
  ) {}

  async execute(command: CreateTagCommand): Promise<any> {
    this.logger.log(`Creating tag: ${command.name}`);

    try {
      // Check if tag already exists
      // Business logic: validation per SECURITY_PLAN.md
      const existing = await this.tagRepository.findByName(command.name);

      if (existing) {
        throw new ConflictException('Tag already exists');
      }

      const tag = Tag.create(command.name);
      await this.tagRepository.save(tag);

      this.logger.log(`✅ Tag created: ${tag.id}`);

      return {
        id: tag.id,
        name: tag.name,
        slug: tag.slug,
      };
    } catch (error: any) {
      this.logger.error(`Failed to create tag: ${error.message}`);
      throw error;
    }
  }
}
