/**
 * Create Tag Command
 * 
 * CQRS: Command to create a new tag
 */

export class CreateTagCommand {
  constructor(public readonly name: string) {}
}
