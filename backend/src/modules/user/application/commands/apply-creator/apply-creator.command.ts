/**
 * Apply Creator Command
 * 
 * CQRS: Command to submit creator application
 */

export class ApplyCreatorCommand {
  constructor(
    public readonly userId: string,
    public readonly displayName: string,
    public readonly bio: string,
    public readonly socialLinks: string | undefined,
    public readonly websiteUrl: string | undefined,
    public readonly contentCategory: string,
  ) {}
}
