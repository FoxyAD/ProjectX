/**
 * Like Comment Command
 */

export class LikeCommentCommand {
  constructor(
    public readonly commentId: string,
    public readonly userId: string,
  ) {}
}
