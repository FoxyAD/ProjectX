/**
 * Refresh Token Command
 *
 * CQRS Command for refreshing access tokens
 */

export class RefreshTokenCommand {
  constructor(public readonly refreshToken: string) {}
}
