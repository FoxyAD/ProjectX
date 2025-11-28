/**
 * Approve Video Command
 * 
 * Application: CQRS Command for approving a video
 * 
 * Reference: CODING_STANDARDS.md - Backend Architecture
 */

export class ApproveVideoCommand {
  constructor(
    public readonly videoId: string,
    public readonly moderatorId: string,
    public readonly reason?: string,
  ) {}
}
