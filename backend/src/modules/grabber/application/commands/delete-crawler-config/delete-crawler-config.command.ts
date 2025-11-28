/**
 * Delete Crawler Config Command
 * 
 * CQRS: Command to delete a crawler configuration
 */

export class DeleteCrawlerConfigCommand {
  constructor(public readonly id: string) {}
}
