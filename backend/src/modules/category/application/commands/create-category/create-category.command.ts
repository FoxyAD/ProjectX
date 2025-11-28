/**
 * Create Category Command
 * 
 * CQRS: Command to create a new category
 * Moves business logic from Controller per CODING_STANDARDS.md
 */

export class CreateCategoryCommand {
  constructor(
    public readonly name: string,
    public readonly description?: string,
  ) {}
}
