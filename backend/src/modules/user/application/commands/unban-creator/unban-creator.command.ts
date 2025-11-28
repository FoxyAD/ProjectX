/**
 * Unban Creator Command
 */

export class UnbanCreatorCommand {
  constructor(
    public readonly creatorId: string,
    public readonly unbannedBy: string, // Admin user ID
  ) {}
}
