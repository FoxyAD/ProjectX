/**
 * Remove From Favorites Command
 */

export class RemoveFromFavoritesCommand {
  constructor(
    public readonly userId: string,
    public readonly videoId: string,
  ) {}
}
