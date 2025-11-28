export class DeleteHistoryEntryCommand {
  constructor(
    public readonly userId: string,
    public readonly entryId: string,
  ) {}
}
