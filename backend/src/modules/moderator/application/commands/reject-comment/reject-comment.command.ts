/**
 * Reject Comment Command
 * CQRS Command for rejecting a comment
 */

export class RejectCommentCommand {
  constructor(
    public readonly commentId: string,
    public readonly moderatorId: string,
    public readonly reason?: string,
  ) {}
}
