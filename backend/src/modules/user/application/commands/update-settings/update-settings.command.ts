export interface UserSettingsData {
  // Privacy
  profileVisibility?: string;
  saveWatchHistory?: boolean;
  showFavoritesPublicly?: boolean;
  showActivityStatus?: boolean;
  // Playback
  autoplay?: boolean;
  defaultQuality?: string;
  playbackSpeed?: string;
  alwaysShowSubtitles?: boolean;
  defaultTheaterMode?: boolean;
  // Notifications
  emailNotifications?: boolean;
  notifyNewUploads?: boolean;
  notifyComments?: boolean;
  notifyLikes?: boolean;
  notifyReplies?: boolean;
}

export class UpdateSettingsCommand {
  constructor(
    public readonly userId: string,
    public readonly data: UserSettingsData,
  ) {}
}
