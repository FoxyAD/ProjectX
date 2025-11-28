/**
 * Register User Command
 * 
 * CQRS: Command for user registration
 * - Write operation
 * - Validates input
 * - Creates new user
 * 
 * Reference: ADR-011 - CQRS Pattern
 */

export class RegisterUserCommand {
  constructor(
    public readonly email: string,
    public readonly password: string,
    public readonly role?: string,
  ) {}
}
