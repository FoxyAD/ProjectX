/**
 * Remove Like Command
 * 
 * Removes user's like/dislike from a comment
 */

export class RemoveLikeCommand {
  constructor(
    public readonly commentId: string,
    public readonly userId: string,
  ) {}
}
