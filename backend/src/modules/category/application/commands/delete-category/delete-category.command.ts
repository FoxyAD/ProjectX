/**
 * Delete Category Command
 * 
 * CQRS: Command to delete a category
 */

export class DeleteCategoryCommand {
  constructor(public readonly id: string) {}
}
