/**
 * Update Category Command
 * 
 * CQRS: Command to update an existing category
 */

export class UpdateCategoryCommand {
  constructor(
    public readonly id: string,
    public readonly name?: string,
    public readonly description?: string,
    public readonly isActive?: boolean,
  ) {}
}
