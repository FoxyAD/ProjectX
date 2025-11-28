/**
 * Create Crawler Config Command
 * 
 * CQRS: Command to create a new crawler configuration
 */

export class CreateCrawlerConfigCommand {
  constructor(
    public readonly site: string,
    public readonly categoryUrl: string,
    public readonly maxVideosPerRun: number,
    public readonly cronSchedule: string,
    public readonly localCategoryId?: string,
  ) {}
}
