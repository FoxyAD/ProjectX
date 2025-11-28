/**
 * Get Favorites Query
 */

export class GetFavoritesQuery {
  constructor(
    public readonly userId: string,
    public readonly page: number = 1,
    public readonly limit: number = 20,
  ) {}
}
