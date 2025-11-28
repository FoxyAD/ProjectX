/**
 * Delete User Command
 * 
 * CQRS Command for deleting/banning a user (Admin only)
 */

export class DeleteUserCommand {
  constructor(
    public readonly userId: string,
  ) {}
}
