/**
 * Get Tag By Slug Handler
 * 
 * CQRS: Query handler for retrieving tag by slug
 */

import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException, Logger } from '@nestjs/common';
import { GetTagBySlugQuery } from './get-tag-by-slug.query';
import { ITagRepository } from '../../../domain/repositories/tag.repository.interface';

@QueryHandler(GetTagBySlugQuery)
export class GetTagBySlugHandler implements IQueryHandler<GetTagBySlugQuery> {
  private readonly logger = new Logger(GetTagBySlugHandler.name);

  constructor(
    @Inject('ITagRepository')
    private readonly tagRepository: ITagRepository,
  ) {}

  async execute(query: GetTagBySlugQuery): Promise<any> {
    this.logger.log(`Fetching tag by slug: ${query.slug}`);
    const tag = await this.tagRepository.findBySlug(query.slug);

    if (!tag) {
      this.logger.warn(`Tag not found: ${query.slug}`);
      throw new NotFoundException('Tag not found');
    }
    this.logger.log(`Tag found: ${tag.id}`);

    return {
      id: tag.id,
      name: tag.name,
      slug: tag.slug,
      videoCount: tag.videoCount,
      createdAt: tag.createdAt,
    };
  }
}
