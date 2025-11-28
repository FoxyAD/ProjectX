/**
 * Reject Video Command
 * 
 * Application: CQRS Command for rejecting a video
 * 
 * Reference: CODING_STANDARDS.md - Backend Architecture
 */

export class RejectVideoCommand {
  constructor(
    public readonly videoId: string,
    public readonly moderatorId: string,
    public readonly reason?: string,
  ) {}
}
