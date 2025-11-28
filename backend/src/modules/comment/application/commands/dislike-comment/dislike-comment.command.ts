/**
 * Dislike Comment Command
 */

export class DislikeCommentCommand {
  constructor(
    public readonly commentId: string,
    public readonly userId: string,
  ) {}
}
