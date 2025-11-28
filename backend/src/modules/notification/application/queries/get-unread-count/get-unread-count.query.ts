/**
 * GetUnreadCount Query
 * 
 * CQRS: Query to get count of unread notifications
 */

export class GetUnreadCountQuery {
  constructor(public readonly userId: string) {}
}
