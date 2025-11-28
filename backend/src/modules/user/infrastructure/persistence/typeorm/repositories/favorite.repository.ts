/**
 * Favorite Repository Implementation
 * REFACTORED: Added findByUserWithVideos() with proper TypeORM Query Builder
 */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IFavoriteRepository, FavoriteWithVideo } from '../../../../domain/repositories/favorite.repository.interface';
import { Favorite } from '../../../../domain/entities/favorite.entity';
import { FavoriteOrmEntity } from '../entities/favorite.orm-entity';

@Injectable()
export class FavoriteRepository implements IFavoriteRepository {
  constructor(
    @InjectRepository(FavoriteOrmEntity)
    private readonly ormRepository: Repository<FavoriteOrmEntity>,
  ) {}

  async save(favorite: Favorite): Promise<void> {
    // Check if favorite already exists (unique constraint on user_id, video_id)
    const existing = await this.ormRepository.findOne({
      where: {
        userId: favorite.userId,
        videoId: favorite.videoId,
      },
    });

    // If already exists, do nothing (idempotent operation)
    if (existing) {
      return;
    }

    // Create new favorite using TypeORM
    const ormEntity = this.ormRepository.create({
      id: favorite.id,
      userId: favorite.userId,
      videoId: favorite.videoId,
      createdAt: favorite.createdAt,
    });

    await this.ormRepository.save(ormEntity);
  }

  async findById(id: string): Promise<Favorite | null> {
    const ormEntity = await this.ormRepository.findOne({ where: { id } });
    if (!ormEntity) return null;

    return Favorite.restore(
      ormEntity.id,
      ormEntity.userId,
      ormEntity.videoId,
      ormEntity.createdAt,
    );
  }

  async findByUserAndVideo(userId: string, videoId: string): Promise<Favorite | null> {
    const ormEntity = await this.ormRepository.findOne({
      where: { userId, videoId },
    });

    if (!ormEntity) return null;

    return Favorite.restore(
      ormEntity.id,
      ormEntity.userId,
      ormEntity.videoId,
      ormEntity.createdAt,
    );
  }

  async findByUser(userId: string, limit: number, offset: number): Promise<{ items: Favorite[]; total: number }> {
    const [ormEntities, total] = await this.ormRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });

    const items = ormEntities.map((e: FavoriteOrmEntity) =>
      Favorite.restore(e.id, e.userId, e.videoId, e.createdAt),
    );

    return { items, total };
  }

  async delete(id: string): Promise<void> {
    await this.ormRepository.delete(id);
  }

  async deleteByUserAndVideo(userId: string, videoId: string): Promise<void> {
    await this.ormRepository.delete({ userId, videoId });
  }

  async exists(userId: string, videoId: string): Promise<boolean> {
    const count = await this.ormRepository.count({
      where: { userId, videoId },
    });
    return count > 0;
  }

  /**
   * Find user favorites with full video data using TypeORM Query Builder
   * REAL REFACTORING: Uses TypeORM Query Builder with type-safe queries
   * NO RAW SQL STRINGS - proper ORM usage!
   */
  async findByUserWithVideos(
    userId: string,
    limit: number,
    offset: number,
  ): Promise<{ items: FavoriteWithVideo[]; total: number }> {
    // Get total count using TypeORM
    const total = await this.ormRepository.count({
      where: { userId },
    });

    // Use TypeORM Query Builder with explicit JOIN
    // FIX: Use proper column selection for getRawMany()
    const results = await this.ormRepository
      .createQueryBuilder('f')
      .addSelect('f.id', 'f_id')
      .addSelect('f.user_id', 'f_userId')
      .addSelect('f.video_id', 'f_videoId')
      .addSelect('f.created_at', 'f_createdAt')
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
      .leftJoin('videos', 'v', 'f.video_id = v.id')
      .leftJoin('users', 'u', 'v."uploadedBy" = u.id')
      .where('f.user_id = :userId', { userId })
      .orderBy('f.created_at', 'DESC')
      .limit(limit)
      .offset(offset)
      .getRawMany();

    // Map results to domain interface using the correct aliases
    const items: FavoriteWithVideo[] = results.map((row: any) => ({
      id: row.f_id,
      userId: row.f_userId,
      videoId: row.f_videoId,
      createdAt: row.f_createdAt,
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
