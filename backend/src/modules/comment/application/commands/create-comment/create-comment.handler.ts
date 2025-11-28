/**
 * Create Comment Handler
 * 
 * Business Logic: Create new comment
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { CreateCommentCommand } from './create-comment.command';
import { CommentEntity } from '../../../infrastructure/persistence/typeorm/comment.orm-entity';

@CommandHandler(CreateCommentCommand)
export class CreateCommentHandler implements ICommandHandler<CreateCommentCommand> {
  private readonly logger = new Logger(CreateCommentHandler.name);

  constructor(private readonly dataSource: DataSource) {}

  async execute(command: CreateCommentCommand): Promise<string> {
    this.logger.log(`Creating comment for video: ${command.videoId}`);

    try {
      const comment = this.dataSource.getRepository(CommentEntity).create({
        id: uuidv4(),
        videoId: command.videoId,
        userId: command.userId,
        content: command.content,
        parentId: command.parentId,
      });

      await this.dataSource.getRepository(CommentEntity).save(comment);

      this.logger.log(`✅ Comment created: ${comment.id}`);
      return comment.id;
    } catch (error: any) {
      this.logger.error(`❌ Failed to create comment: ${error.message}`);
      throw error;
    }
  }
}
