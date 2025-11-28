/**
 * MarkAllAsRead Command
 * 
 * CQRS: Command to mark all notifications as read for a user
 */

export class MarkAllAsReadCommand {
  constructor(public readonly userId: string) {}
}
