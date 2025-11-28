export class UpdateProfileCommand {
  constructor(
    public readonly userId: string,
    public readonly data: {
      username?: string;
      displayName?: string;
      bio?: string;
      location?: string;
      website?: string;
      avatar?: string;
    },
  ) {}
}
