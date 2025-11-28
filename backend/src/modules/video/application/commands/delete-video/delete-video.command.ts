/**
 * Delete Video Command
 * 
 * CQRS: Command to delete a video
 * Moves business logic from Controller per CODING_STANDARDS.md
 */

export class DeleteVideoCommand {
  constructor(public readonly videoId: string) {}
}
