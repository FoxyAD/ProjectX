/**
 * Update Transcoding Settings Command
 * 
 * Application: CQRS Command for updating transcoding configuration
 * 
 * Security: ADMIN role required (SECURITY_PLAN.md)
 */

export class UpdateTranscodingSettingsCommand {
  constructor(
    public readonly resolutions: string[],
    public readonly videoCodec: string,
    public readonly audioCodec: string,
    public readonly videoBitrate: string,
    public readonly audioBitrate: string,
    public readonly preset: string,
    public readonly hwAcceleration: boolean,
  ) {}
}
