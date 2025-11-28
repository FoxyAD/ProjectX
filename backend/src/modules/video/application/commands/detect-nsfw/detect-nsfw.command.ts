/**
 * Detect NSFW Command
 * 
 * Triggers NSFW detection for a video using its thumbnail
 */

export class DetectNSFWCommand {
  constructor(
    public readonly videoId: string,
  ) {}
}
