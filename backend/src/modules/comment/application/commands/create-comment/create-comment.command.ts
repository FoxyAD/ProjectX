/**
 * Create Comment Command
 * 
 * CQRS Write Operation: Add comment to video
 */

export class CreateCommentCommand {
  constructor(
    public readonly videoId: string,
    public readonly userId: string,
    public readonly content: string,
    public readonly parentId?: string,
  ) {}
}
