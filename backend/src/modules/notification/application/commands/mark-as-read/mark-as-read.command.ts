/**
 * MarkAsRead Command
 * 
 * CQRS: Command to mark notification as read
 */

export class MarkAsReadCommand {
  constructor(
    public readonly notificationId: string,
    public readonly userId: string, // SECURITY: Verify ownership
  ) {}
}
