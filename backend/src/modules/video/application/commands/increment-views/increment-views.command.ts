/**
 * Increment Views Command
 * 
 * CQRS Command for incrementing video view count
 */

export class IncrementViewsCommand {
  constructor(public readonly videoId: string) {}
}
