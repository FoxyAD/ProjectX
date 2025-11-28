/**
 * Create Video Command
 * 
 * CQRS: Command for creating a new video
 * Reference: INDEX.md Section 5 - CQRS Commands (lines 645-650)
 */

export class CreateVideoCommand {
  constructor(
    public readonly title: string,
    public readonly description: string,
    public readonly uploadedBy: string, // User ID
    public readonly filePath?: string, // Optional: path to uploaded file
    public readonly tagIds?: string[], // Optional: array of tag IDs
  ) {}
}
