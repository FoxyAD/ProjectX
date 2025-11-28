export class UpdateProfileCommand {
  constructor(
    public readonly userId: string,
    public readonly data: {
      displayName?: string;
      bio?: string;
      location?: string;
      website?: string;
      avatar?: string;
    },
  ) {}
}
