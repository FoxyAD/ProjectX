/**
 * Attach Categories Command
 * 
 * CQRS: Command to attach multiple categories to a video
 * Used by auto-grabber to assign detected categories
 */

export class AttachCategoriesCommand {
  constructor(
    public readonly videoId: string,
    public readonly categoryIds: string[],
  ) {}
}
