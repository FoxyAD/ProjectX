/**
 * Get Crawler Config By ID Query
 * 
 * CQRS: Query to retrieve a specific crawler configuration
 */

export class GetCrawlerConfigByIdQuery {
  constructor(public readonly id: string) {}
}
