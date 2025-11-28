/**
 * Dislike Video Command
 * REFACTORED: Proper CQRS command for disliking a video
 */

export class DislikeVideoCommand {
  constructor(
    public readonly userId: string,
    public readonly videoId: string,
  ) {}
}
