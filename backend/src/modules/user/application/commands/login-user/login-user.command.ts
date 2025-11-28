/**
 * Login User Command
 * 
 * CQRS: Command for user authentication
 * - Write operation (updates last login, etc.)
 * - Returns JWT tokens
 * 
 * Reference: ADR-009 - JWT Authentication
 */

export class LoginUserCommand {
  constructor(
    public readonly email: string,
    public readonly password: string,
  ) {}
}
