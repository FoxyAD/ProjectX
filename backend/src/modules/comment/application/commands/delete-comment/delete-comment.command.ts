/**
 * Delete Comment Command
 * 
 * CQRS Write Operation: Delete comment
 */

export class DeleteCommentCommand {
  constructor(
    public readonly commentId: string,
    public readonly userId: string,
  ) {}
}
