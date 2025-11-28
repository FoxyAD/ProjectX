/**
 * Like Video Command
 * REFACTORED: Proper CQRS command for liking a video
 */

export class LikeVideoCommand {
  constructor(
    public readonly userId: string,
    public readonly videoId: string,
  ) {}
}
