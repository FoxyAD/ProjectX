/**
 * Update Video Command
 * CQRS Command for updating video metadata
 */

export class UpdateVideoCommand {
  constructor(
    public readonly videoId: string,
    public readonly userId: string,
    public readonly title?: string,
    public readonly description?: string,
    public readonly categoryId?: string | null,
  ) {}
}
