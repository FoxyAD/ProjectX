/**
 * Update Video Count Command
 * 
 * CQRS: Command to update video count for a category
 * Called when videos are attached/detached from categories
 * 
 * Per CODING_STANDARDS.md: Business logic in Handler
 */

export class UpdateVideoCategoryCountCommand {
  constructor(
    public readonly categoryId: string,
    public readonly increment: number, // +1 for attach, -1 for detach
  ) {}
}
