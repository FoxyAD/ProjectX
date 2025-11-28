/**
 * Track Video View Command
 */

export class TrackVideoViewCommand {
  constructor(
    public readonly userId: string,
    public readonly videoId: string,
    public readonly progress: number = 0,
  ) {}
}
