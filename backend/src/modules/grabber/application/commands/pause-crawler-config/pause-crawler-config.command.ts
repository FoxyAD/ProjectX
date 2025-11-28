/**
 * Pause Crawler Config Command
 * 
 * CQRS: Command to pause a crawler configuration
 */

export class PauseCrawlerConfigCommand {
  constructor(public readonly id: string) {}
}
