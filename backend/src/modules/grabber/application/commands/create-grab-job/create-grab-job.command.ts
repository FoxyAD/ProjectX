/**
 * Create Grab Job Command
 * 
 * CQRS: Command for creating a new grab job
 * - Validates source URL
 * - Checks for duplicates
 * - Queues job for processing
 * 
 * Reference: ADR-011 - CQRS Commands
 */

export class CreateGrabJobCommand {
  constructor(
    public readonly sourceUrl: string,
    public readonly createdBy: string,
  ) {}
}
