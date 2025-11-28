import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { UpdateSettingsCommand } from './update-settings.command';
import { UserSettingsOrmEntity } from '../../../infrastructure/persistence/typeorm/entities/user-settings.orm-entity';

@CommandHandler(UpdateSettingsCommand)
export class UpdateSettingsHandler implements ICommandHandler<UpdateSettingsCommand> {
  private readonly logger = new Logger(UpdateSettingsHandler.name);

  constructor(private readonly dataSource: DataSource) {}

  async execute(command: UpdateSettingsCommand): Promise<UserSettingsOrmEntity> {
    this.logger.log(`Updating settings for user: ${command.userId}`);

    const settingsRepository = this.dataSource.getRepository(UserSettingsOrmEntity);

    // Find or create settings
    let settings = await settingsRepository.findOne({
      where: { userId: command.userId },
    });

    if (!settings) {
      settings = settingsRepository.create({
        userId: command.userId,
      });
    }

    // Update only provided fields
    const data = command.data;

    // Privacy
    if (data.profileVisibility !== undefined) settings.profileVisibility = data.profileVisibility;
    if (data.saveWatchHistory !== undefined) settings.saveWatchHistory = data.saveWatchHistory;
    if (data.showFavoritesPublicly !== undefined) settings.showFavoritesPublicly = data.showFavoritesPublicly;
    if (data.showActivityStatus !== undefined) settings.showActivityStatus = data.showActivityStatus;

    // Playback
    if (data.autoplay !== undefined) settings.autoplay = data.autoplay;
    if (data.defaultQuality !== undefined) settings.defaultQuality = data.defaultQuality;
    if (data.playbackSpeed !== undefined) settings.playbackSpeed = data.playbackSpeed;
    if (data.alwaysShowSubtitles !== undefined) settings.alwaysShowSubtitles = data.alwaysShowSubtitles;
    if (data.defaultTheaterMode !== undefined) settings.defaultTheaterMode = data.defaultTheaterMode;

    // Notifications
    if (data.emailNotifications !== undefined) settings.emailNotifications = data.emailNotifications;
    if (data.notifyNewUploads !== undefined) settings.notifyNewUploads = data.notifyNewUploads;
    if (data.notifyComments !== undefined) settings.notifyComments = data.notifyComments;
    if (data.notifyLikes !== undefined) settings.notifyLikes = data.notifyLikes;
    if (data.notifyReplies !== undefined) settings.notifyReplies = data.notifyReplies;

    await settingsRepository.save(settings);

    this.logger.log(`✅ Settings updated for user: ${command.userId}`);
    return settings;
  }
}
