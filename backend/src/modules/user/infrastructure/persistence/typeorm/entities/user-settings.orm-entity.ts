import { Entity, PrimaryColumn, Column, OneToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { UserOrmEntity } from './user.orm-entity';

@Entity('user_settings')
export class UserSettingsOrmEntity {
  @PrimaryColumn('uuid')
  userId: string;

  @OneToOne(() => UserOrmEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: UserOrmEntity;

  // Privacy Settings
  @Column({ type: 'varchar', length: 20, default: 'public' })
  profileVisibility: string; // 'public' | 'private'

  @Column({ type: 'boolean', default: true })
  saveWatchHistory: boolean;

  @Column({ type: 'boolean', default: true })
  showFavoritesPublicly: boolean;

  @Column({ type: 'boolean', default: false })
  showActivityStatus: boolean;

  // Playback Settings
  @Column({ type: 'boolean', default: true })
  autoplay: boolean;

  @Column({ type: 'varchar', length: 10, default: 'auto' })
  defaultQuality: string; // 'auto' | '2160p' | '1080p' | '720p' | '480p' | '360p'

  @Column({ type: 'varchar', length: 10, default: '1' })
  playbackSpeed: string; // '0.25' | '0.5' | '0.75' | '1' | '1.25' | '1.5' | '1.75' | '2'

  @Column({ type: 'boolean', default: false })
  alwaysShowSubtitles: boolean;

  @Column({ type: 'boolean', default: false })
  defaultTheaterMode: boolean;

  // Notification Settings
  @Column({ type: 'boolean', default: true })
  emailNotifications: boolean;

  @Column({ type: 'boolean', default: true })
  notifyNewUploads: boolean;

  @Column({ type: 'boolean', default: true })
  notifyComments: boolean;

  @Column({ type: 'boolean', default: false })
  notifyLikes: boolean;

  @Column({ type: 'boolean', default: true })
  notifyReplies: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
