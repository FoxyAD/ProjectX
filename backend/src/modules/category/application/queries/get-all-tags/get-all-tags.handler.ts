/**
 * Get All Tags Handler
 * 
 * CQRS: Query handler for retrieving all tags
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetAllTagsQuery } from './get-all-tags.query';
import { ITagRepository } from '../../../domain/repositories/tag.repository.interface';

@QueryHandler(GetAllTagsQuery)
export class GetAllTagsHandler implements IQueryHandler<GetAllTagsQuery> {
  private readonly logger = new Logger(GetAllTagsHandler.name);

  constructor(
    @Inject('ITagRepository')
    private readonly tagRepository: ITagRepository,
  ) {}

  async execute(): Promise<any[]> {
    this.logger.log('Fetching all tags');
    const tags = await this.tagRepository.findAll();
    this.logger.log(`Found ${tags.length} tags`);

    return tags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      videoCount: tag.videoCount,
    }));
  }
}
