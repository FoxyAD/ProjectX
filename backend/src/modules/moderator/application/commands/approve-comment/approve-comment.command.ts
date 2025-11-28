/**
 * Approve Comment Command
 * CQRS Command for approving a comment
 */

export class ApproveCommentCommand {
  constructor(
    public readonly commentId: string,
    public readonly moderatorId: string,
    public readonly reason?: string,
  ) {}
}
