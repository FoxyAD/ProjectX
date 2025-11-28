/**
 * Get Watch History Query
 */

export class GetWatchHistoryQuery {
  constructor(
    public readonly userId: string,
    public readonly page: number = 1,
    public readonly limit: number = 20,
  ) {}
}
