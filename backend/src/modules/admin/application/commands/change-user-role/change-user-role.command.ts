/**
 * Change User Role Command
 * 
 * CQRS Command for changing a user's role (Admin only)
 */

export class ChangeUserRoleCommand {
  constructor(
    public readonly userId: string,
    public readonly newRole: 'USER' | 'ADMIN',
  ) {}
}
