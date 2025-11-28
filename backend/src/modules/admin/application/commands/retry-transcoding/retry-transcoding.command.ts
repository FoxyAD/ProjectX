/**
 * Retry Transcoding Command
 * 
 * Re-triggers transcoding for a failed video
 * Conforms to SECURITY_PLAN.md - Admin actions must be logged
 */

export class RetryTranscodingCommand {
  constructor(
    public readonly videoId: string,
  ) {}
}
