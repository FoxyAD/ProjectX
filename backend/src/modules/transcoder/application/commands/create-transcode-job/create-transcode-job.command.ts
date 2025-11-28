/**
 * Create Transcode Job Command
 * 
 * CQRS: Command for creating a new transcode job
 * Reference: ADR-011 - CQRS Commands
 */

export class CreateTranscodeJobCommand {
  constructor(
    public readonly videoId: string,
    public readonly sourceVideoPath: string,
    public readonly outputDirectory: string,
  ) {}
}
