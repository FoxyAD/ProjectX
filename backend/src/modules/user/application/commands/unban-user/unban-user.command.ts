/**
 * Unban User Command
 */

export class UnbanUserCommand {
  constructor(
    public readonly userId: string,
    public readonly unbannedBy: string,
  ) {}
}
