/**
 * Remove Like Command
 * REFACTORED: Proper CQRS command for removing a like/dislike
 */

export class RemoveLikeCommand {
  constructor(
    public readonly userId: string,
    public readonly videoId: string,
  ) {}
}
