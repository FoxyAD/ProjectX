/**
 * GetUserNotifications Query
 * 
 * CQRS: Query to get user's notifications
 */

export class GetUserNotificationsQuery {
  constructor(
    public readonly userId: string,
    public readonly limit: number = 20,
    public readonly offset: number = 0,
  ) {}
}
