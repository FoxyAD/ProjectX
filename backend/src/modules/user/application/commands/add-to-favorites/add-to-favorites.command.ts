/**
 * Add To Favorites Command
 */

export class AddToFavoritesCommand {
  constructor(
    public readonly userId: string,
    public readonly videoId: string,
  ) {}
}
