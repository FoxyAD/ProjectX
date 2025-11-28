/**
 * Detect Intro/Outro Command
 * 
 * Trigger intro/outro detection for a video
 */

export class DetectIntroOutroCommand {
  constructor(
    public readonly videoId: string,
    public readonly videoPath?: string, // Optional: storage path for original video
  ) {}
}
