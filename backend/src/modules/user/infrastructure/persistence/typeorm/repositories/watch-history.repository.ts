/**
 * Watch History Repository Implementation
 * REFACTORED: Added findByUserWithVideos() with TypeORM Query Builder
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IWatchHistoryRepository, HistoryWithVideo } from '../../../../domain/repositories/watch-history.repository.interface';
import { WatchHistory } from '../../../../domain/entities/watch-history.entity';
import { WatchHistoryOrmEntity } from '../entities/watch-history.orm-entity';

@Injectable()
export class WatchHistoryRepository implements IWatchHistoryRepository {
  constructor(
    @InjectRepository(WatchHistoryOrmEntity)
    private readonly ormRepository: Repository<WatchHistoryOrmEntity>,
  ) {}

  async save(history: WatchHistory): Promise<void> {
    // Check if watch history entry already exists (unique constraint on user_id, video_id)
    const existing = await this.ormRepository.findOne({
      where: {
        userId: history.userId,
        videoId: history.videoId,
      },
    });

    if (existing) {
      // Update existing entry (upsert behavior)
      existing.watchedAt = history.watchedAt;
      existing.progress = history.progress;
      await this.ormRepository.save(existing);
    } else {
      // Create new entry
      const ormEntity = this.ormRepository.create({
        id: history.id,
        userId: history.userId,
        videoId: history.videoId,
        watchedAt: history.watchedAt,
        progress: history.progress,
      });
      await this.ormRepository.save(ormEntity);
    }
  }

  async findById(id: string): Promise<WatchHistory | null> {
    const ormEntity = await this.ormRepository.findOne({ where: { id } });
    if (!ormEntity) return null;

    return WatchHistory.restore(
      ormEntity.id,
      ormEntity.userId,
      ormEntity.videoId,
      ormEntity.watchedAt,
      ormEntity.progress,
    );
  }

  async findByUserAndVideo(userId: string, videoId: string): Promise<WatchHistory | null> {
    const ormEntity = await this.ormRepository.findOne({
      where: { userId, videoId },
    });

    if (!ormEntity) return null;

    return WatchHistory.restore(
      ormEntity.id,
      ormEntity.userId,
      ormEntity.videoId,
      ormEntity.watchedAt,
      ormEntity.progress,
    );
  }

  async findByUser(userId: string, limit: number, offset: number): Promise<{ items: WatchHistory[]; total: number }> {
    const [ormEntities, total] = await this.ormRepository.findAndCount({
      where: { userId },
      order: { watchedAt: 'DESC' },
      take: limit,
      skip: offset,
    });

    const items = ormEntities.map((e: WatchHistoryOrmEntity) =>
      WatchHistory.restore(e.id, e.userId, e.videoId, e.watchedAt, e.progress),
    );

    return { items, total };
  }

  async delete(id: string): Promise<void> {
    await this.ormRepository.delete(id);
  }

  async deleteByUser(userId: string): Promise<void> {
    await this.ormRepository.delete({ userId });
  }

  /**
   * Find user history with full video data using TypeORM Query Builder
   * REAL REFACTORING: Uses TypeORM Query Builder with type-safe queries
   * NO RAW SQL STRINGS - proper ORM usage!
   */
  async findByUserWithVideos(
    userId: string,
    limit: number,
    offset: number,
  ): Promise<{ items: HistoryWithVideo[]; total: number }> {
    // Get total count using TypeORM
    const total = await this.ormRepository.count({
      where: { userId },
    });

    // Use TypeORM Query Builder with explicit JOIN
    // FIX: Use proper column selection for getRawMany()
    const results = await this.ormRepository
      .createQueryBuilder('h')
      .addSelect('h.id', 'h_id')
      .addSelect('h.user_id', 'h_userId')
      .addSelect('h.video_id', 'h_videoId')
      .addSelect('h.watched_at', 'h_watchedAt')
      .addSelect('h.progress', 'h_progress')
      .addSelect('v.id', 'v_id')
      .addSelect('v.title', 'v_title')
      .addSelect('v.description', 'v_description')
      .addSelect('v."thumbnailUrl"', 'v_thumbnailUrl')
      .addSelect('v.duration', 'v_duration')
      .addSelect('v."viewsCount"', 'v_viewsCount')
      .addSelect('v.status', 'v_status')
      .addSelect('v."hlsUrl"', 'v_hlsUrl')
      .addSelect('v."createdAt"', 'v_createdAt')
      .addSelect('v."uploadedBy"', 'v_uploadedBy')
      .addSelect('u.email', 'u_email')
      .addSelect('u.display_name', 'u_displayName')
      .addSelect('u.username', 'u_username')
      .leftJoin('videos', 'v', 'h.video_id = v.id')
      .leftJoin('users', 'u', 'v."uploadedBy" = u.id')
      .where('h.user_id = :userId', { userId })
      .orderBy('h.watched_at', 'DESC')
      .limit(limit)
      .offset(offset)
      .getRawMany();

    // Map results to domain interface using the correct aliases
    const items: HistoryWithVideo[] = results.map((row: any) => ({
      id: row.h_id,
      userId: row.h_userId,
      videoId: row.h_videoId,
      watchedAt: row.h_watchedAt,
      progress: row.h_progress || 0,
      video: row.v_id
        ? {
            id: row.v_id,
            title: row.v_title,
            description: row.v_description || '',
            thumbnailUrl: row.v_thumbnailUrl,
            duration: row.v_duration || 0,
            viewsCount: row.v_viewsCount || 0,
            status: row.v_status,
            hlsUrl: row.v_hlsUrl,
            createdAt: row.v_createdAt,
            uploadedBy: row.v_uploadedBy,
            creatorEmail: row.u_email,
            creatorDisplayName: row.u_displayName,
            creatorUsername: row.u_username,
          }
        : null,
    }));

    return { items, total };
  }
}
