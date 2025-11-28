/**
 * Add To Favorites Handler
 */

import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger, ConflictException } from '@nestjs/common';
import { AddToFavoritesCommand } from './add-to-favorites.command';
import { IFavoriteRepository, FAVORITE_REPOSITORY } from '../../../domain/repositories/favorite.repository.interface';
import { Favorite } from '../../../domain/entities/favorite.entity';

@CommandHandler(AddToFavoritesCommand)
export class AddToFavoritesHandler implements ICommandHandler<AddToFavoritesCommand> {
  private readonly logger = new Logger(AddToFavoritesHandler.name);

  constructor(
    @Inject(FAVORITE_REPOSITORY)
    private readonly favoriteRepository: IFavoriteRepository,
  ) {}

  async execute(command: AddToFavoritesCommand): Promise<void> {
    const { userId, videoId } = command;

    try {
      // Check if already favorited
      const exists = await this.favoriteRepository.exists(userId, videoId);
      if (exists) {
        throw new ConflictException('Video already in favorites');
      }

      const favorite = Favorite.create(userId, videoId);
      await this.favoriteRepository.save(favorite);
      this.logger.log(`User ${userId} added video ${videoId} to favorites`);
    } catch (error) {
      this.logger.error(`Failed to add video ${videoId} to favorites for user ${userId}`, error);
      throw error;
    }
  }
}
