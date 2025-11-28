/**
 * Delete Tag Handler
 * 
 * CQRS: Handles tag deletion
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { DeleteTagCommand } from './delete-tag.command';
import { ITagRepository } from '../../../domain/repositories/tag.repository.interface';

@CommandHandler(DeleteTagCommand)
export class DeleteTagHandler implements ICommandHandler<DeleteTagCommand, void> {
  private readonly logger = new Logger(DeleteTagHandler.name);

  constructor(
    @Inject('ITagRepository')
    private readonly tagRepository: ITagRepository,
  ) {}

  async execute(command: DeleteTagCommand): Promise<void> {
    this.logger.log(`Deleting tag: ${command.id}`);

    try {
      await this.tagRepository.delete(command.id);
      this.logger.log(`✅ Tag deleted: ${command.id}`);
    } catch (error: any) {
      this.logger.error(`Failed to delete tag: ${error.message}`);
      throw error;
    }
  }
}
