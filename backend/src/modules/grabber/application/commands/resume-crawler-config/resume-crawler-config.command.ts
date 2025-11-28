/**
 * Resume Crawler Config Command
 * 
 * CQRS: Command to resume a paused crawler configuration
 */

export class ResumeCrawlerConfigCommand {
  constructor(public readonly id: string) {}
}
