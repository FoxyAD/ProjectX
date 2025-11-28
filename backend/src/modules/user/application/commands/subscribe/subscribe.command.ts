export class SubscribeCommand {
  constructor(
    public readonly subscriberId: string,
    public readonly subscribedToId: string,
  ) {}
}
