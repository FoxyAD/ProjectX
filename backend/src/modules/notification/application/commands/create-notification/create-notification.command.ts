/**
 * CreateNotification Command
 * 
 * CQRS: Command to create a new notification
 */

export class CreateNotificationCommand {
  constructor(
    public readonly userId: string,
    public readonly type: string,
    public readonly title: string,
    public readonly message: string,
    public readonly link?: string,
  ) {}
}
