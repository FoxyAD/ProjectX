/**
 * Retry Grab Job Command
 * 
 * CQRS Command to retry a failed grab job
 * Reference: CODING_STANDARDS.md - CQRS Pattern
 */

export class RetryGrabJobCommand {
  constructor(
    public readonly jobId: string,
    public readonly userId: string,
  ) {}
}
