/**
 * Delete Tag Command
 * 
 * CQRS: Command to delete a tag
 */

export class DeleteTagCommand {
  constructor(public readonly id: string) {}
}
