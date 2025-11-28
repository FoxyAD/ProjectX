/**
 * Ban Creator Command
 * 
 * CQRS: Command to ban a creator (prevent uploads/actions)
 */

export class BanCreatorCommand {
  constructor(
    public readonly creatorId: string,
    public readonly reason: string,
    public readonly bannedBy: string, // Admin user ID
  ) {}
}
