/**
 * Delete Comment Command
 * 
 * Application: CQRS Command for admin to delete any comment
 * 
 * Security: ADMIN role required (SECURITY_PLAN.md)
 */

export class DeleteCommentCommand {
  constructor(
    public readonly commentId: string,
    public readonly adminId: string,
  ) {}
}
