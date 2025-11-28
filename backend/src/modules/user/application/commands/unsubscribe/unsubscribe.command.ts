export class UnsubscribeCommand {
  constructor(
    public readonly subscriberId: string,
    public readonly subscribedToId: string,
  ) {}
}
