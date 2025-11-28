/**
 * Run Auto Grabber Command
 * 
 * CQRS Command to execute auto-crawler for a config
 */

export class RunAutoGrabberCommand {
  constructor(
    public readonly configId: string,
  ) {}
}
