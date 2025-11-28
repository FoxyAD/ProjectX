/**
 * Remove From Favorites Handler
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { RemoveFromFavoritesCommand } from './remove-from-favorites.command';
import { IFavoriteRepository, FAVORITE_REPOSITORY } from '../../../domain/repositories/favorite.repository.interface';

@CommandHandler(RemoveFromFavoritesCommand)
export class RemoveFromFavoritesHandler implements ICommandHandler<RemoveFromFavoritesCommand> {
  private readonly logger = new Logger(RemoveFromFavoritesHandler.name);

  constructor(
    @Inject(FAVORITE_REPOSITORY)
    private readonly favoriteRepository: IFavoriteRepository,
  ) {}

  async execute(command: RemoveFromFavoritesCommand): Promise<void> {
    const { userId, videoId } = command;

    try {
      await this.favoriteRepository.deleteByUserAndVideo(userId, videoId);
      this.logger.log(`User ${userId} removed video ${videoId} from favorites`);
    } catch (error) {
      this.logger.error(`Failed to remove video ${videoId} from favorites for user ${userId}`, error);
      throw error;
    }
  }
}
