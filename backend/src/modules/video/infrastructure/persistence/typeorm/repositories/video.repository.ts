/**
 * Video Repository Implementation
 * 
 * Infrastructure: Concrete implementation of IVideoRepository
 * - Uses TypeORM for persistence
 * - Maps between Domain and ORM entities
 * - Publishes domain events
 * 
 * Reference: INDEX.md Section 3 - Infrastructure Implementation (lines 518-550)
 * Reference: ADR-013 - Repository Pattern
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventBus } from '@nestjs/cqrs';
import { IVideoRepository } from '../../../../domain/repositories/video.repository.interface';
import { Video } from '../../../../domain/entities/video.entity';
import { VideoId } from '../../../../domain/value-objects/video-id.vo';
import { VideoOrmEntity } from '../entities/video.orm-entity';
import { VideoMapper } from '../mappers/video.mapper';

@Injectable()
export class VideoRepository implements IVideoRepository {
  constructor(
    @InjectRepository(VideoOrmEntity)
    private readonly ormRepository: Repository<VideoOrmEntity>,
    private readonly mapper: VideoMapper,
    private readonly eventBus: EventBus,
  ) {}

  /**
   * Save video (create or update)
   * Publishes domain events after successful save
   */
  async save(video: Video): Promise<void> {
    const ormEntity = this.mapper.toORM(video);
    await this.ormRepository.save(ormEntity);

    // Publish domain events
    video.domainEvents.forEach((event) => {
      this.eventBus.publish(event);
    });
    video.clearEvents();
  }

  /**
   * Find video by ID
   */
  async findById(id: VideoId): Promise<Video | null> {
    const ormEntity = await this.ormRepository.findOne({
      where: { id: id.value },
    });

    return ormEntity ? this.mapper.toDomain(ormEntity) : null;
  }

  /**
   * Update NSFW detection data for a video
   */
  async updateNSFWData(
    id: VideoId,
    contentRating: string,
    nsfwScore: number,
    detectedAt: Date,
  ): Promise<void> {
    await this.ormRepository.update(id.value, {
      contentRating,
      nsfwScore,
      nsfwDetectedAt: detectedAt,
    });
  }

  /**
   * Find video by hash for duplicate detection
   */
  async findByHash(hash: string): Promise<Video | null> {
    const ormEntity = await this.ormRepository.findOne({
      where: { videoHash: hash },
    });

    return ormEntity ? this.mapper.toDomain(ormEntity) : null;
  }

  /**
   * Update video hash
   */
  async updateVideoHash(id: VideoId, hash: string): Promise<void> {
    await this.ormRepository.update(id.value, {
      videoHash: hash,
    });
  }

  /**
   * Update intro/outro detection data
   */
  async updateIntroOutroData(
    id: VideoId,
    introStart: number | null,
    introEnd: number | null,
    outroStart: number | null,
    detectedAt: Date,
  ): Promise<void> {
    await this.ormRepository.update(id.value, {
      introStart,
      introEnd,
      outroStart,
      introOutroDetectedAt: detectedAt,
    });
  }

  /**
   * Find videos by uploader (User ID)
   */
  async findByUploader(uploaderId: string): Promise<Video[]> {
    const ormEntities = await this.ormRepository.find({
      where: { uploadedBy: uploaderId },
      order: { createdAt: 'DESC' },
    });

    return this.mapper.toDomainMany(ormEntities);
  }

  /**
   * Find all ready videos (for listing)
   */
  async findAllReady(limit: number, offset: number): Promise<Video[]> {
    const ormEntities = await this.ormRepository.find({
      where: { status: 'ready' },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });

    return this.mapper.toDomainMany(ormEntities);
  }

  /**
   * Check if video exists by ID
   */
  async exists(id: VideoId): Promise<boolean> {
    const count = await this.ormRepository.count({
      where: { id: id.value },
    });

    return count > 0;
  }

  /**
   * Delete video
   */
  async delete(id: VideoId): Promise<void> {
    await this.ormRepository.delete({ id: id.value });
  }

  /**
   * Search videos with filters
   * Uses PostgreSQL full-text search
   */
  async search(params: {
    searchTerm?: string;
    categoryId?: string;
    tagIds?: string[];
    status?: string;
    limit: number;
    offset: number;
  }): Promise<{ videos: Video[]; total: number }> {
    const { searchTerm, categoryId, tagIds, status, limit, offset } = params;

    // Build query
    const queryBuilder = this.ormRepository.createQueryBuilder('video');

    // Left join categories, tags, and user for filtering and display
    queryBuilder
      .leftJoinAndSelect('video.categories', 'category')
      .leftJoinAndSelect('video.tags', 'tag')
      .leftJoinAndSelect('video.user', 'user');

    // Full-text search on title and description
    if (searchTerm && searchTerm.trim()) {
      queryBuilder.andWhere(
        `(
          to_tsvector('english', video.title) @@ plainto_tsquery('english', :searchTerm)
          OR to_tsvector('english', video.description) @@ plainto_tsquery('english', :searchTerm)
          OR video.title ILIKE :likeSearch
        )`,
        { 
          searchTerm,
          likeSearch: `%${searchTerm}%`,
        },
      );
    }

    // Filter by category
    if (categoryId) {
      queryBuilder.andWhere('category.id = :categoryId', { categoryId });
    }

    // Filter by tags
    if (tagIds && tagIds.length > 0) {
      queryBuilder.andWhere('tag.id IN (:...tagIds)', { tagIds });
    }

    // Filter by status
    if (status) {
      queryBuilder.andWhere('video.status = :status', { status });
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Get paginated results
    const ormEntities = await queryBuilder
      .orderBy('video.createdAt', 'DESC')
      .skip(offset)
      .take(limit)
      .getMany();

    // Map to domain
    const videos = this.mapper.toDomainMany(ormEntities);

    return { videos, total };
  }

  /**
   * Search with user relation loaded (for API responses with username)
   */
  async searchWithUser(params: {
    searchTerm?: string;
    categoryId?: string;
    tagIds?: string[];
    status?: string;
    resolution?: string;
    minDuration?: number;
    maxDuration?: number;
    uploadedAfter?: Date;
    sortBy?: 'views' | 'date' | 'title';
    sortOrder?: 'ASC' | 'DESC';
    limit: number;
    offset: number;
  }): Promise<{ videos: VideoOrmEntity[]; total: number }> {
    const {
      searchTerm,
      categoryId,
      tagIds,
      status,
      resolution,
      minDuration,
      maxDuration,
      uploadedAfter,
      sortBy,
      sortOrder,
      limit,
      offset,
    } = params;

    // Build query
    const queryBuilder = this.ormRepository.createQueryBuilder('video');

    // Left join categories, tags, and user for filtering and display
    queryBuilder
      .leftJoinAndSelect('video.categories', 'category')
      .leftJoinAndSelect('video.tags', 'tag')
      .leftJoinAndSelect('video.user', 'user');

    // Full-text search on title and description
    if (searchTerm && searchTerm.trim()) {
      queryBuilder.andWhere(
        `(
          to_tsvector('english', video.title) @@ plainto_tsquery('english', :searchTerm)
          OR to_tsvector('english', video.description) @@ plainto_tsquery('english', :searchTerm)
          OR video.title ILIKE :likeSearch
        )`,
        { 
          searchTerm,
          likeSearch: `%${searchTerm}%`,
        },
      );
    }

    // Filter by category
    if (categoryId) {
      queryBuilder.andWhere('category.id = :categoryId', { categoryId });
    }

    // Filter by tags
    if (tagIds && tagIds.length > 0) {
      queryBuilder.andWhere('tag.id IN (:...tagIds)', { tagIds });
    }

    // Filter by status
    if (status) {
      queryBuilder.andWhere('video.status = :status', { status });
    }

    // Filter by resolution (360p, 480p, 720p, 1080p, 4K)
    if (resolution) {
      queryBuilder.andWhere('video.resolution = :resolution', { resolution });
    }

    // Filter by minimum duration
    if (minDuration !== undefined) {
      queryBuilder.andWhere('video.duration >= :minDuration', { minDuration });
    }

    // Filter by maximum duration
    if (maxDuration !== undefined) {
      queryBuilder.andWhere('video.duration <= :maxDuration', { maxDuration });
    }

    // Filter by upload date
    if (uploadedAfter) {
      queryBuilder.andWhere('video.createdAt >= :uploadedAfter', { uploadedAfter });
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Dynamic sorting
    let orderByField = 'video.createdAt';
    if (sortBy === 'views') {
      orderByField = 'video.viewsCount';
    } else if (sortBy === 'title') {
      orderByField = 'video.title';
    }
    const orderDirection = sortOrder || 'DESC';

    // Get paginated results with user relation
    const videos = await queryBuilder
      .orderBy(orderByField, orderDirection)
      .skip(offset)
      .take(limit)
      .getMany();

    return { videos, total };
  }

  /**
   * Increment view count for a video
   */
  async incrementViews(id: VideoId): Promise<void> {
    await this.ormRepository
      .createQueryBuilder()
      .update(VideoOrmEntity)
      .set({ viewsCount: () => '"viewsCount" + 1' })
      .where('id = :id', { id: id.value })
      .execute();
  }
}
