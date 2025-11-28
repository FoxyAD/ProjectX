/**
 * Watch History ORM Entity
 */

import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity('watch_history')
export class WatchHistoryOrmEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @Column({ type: 'uuid', name: 'video_id' })
  videoId: string;

  @Column({ type: 'timestamp', name: 'watched_at' })
  watchedAt: Date;

  @Column({ type: 'int', default: 0 })
  progress: number;
}
