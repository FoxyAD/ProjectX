/**
 * User DTO (Data Transfer Object)
 * 
 * CQRS: Read model for queries
 * - Simple data structure (no domain logic)
 * - For API responses
 * 
 * Reference: ADR-011 - CQRS, Read Side DTOs
 */

export class UserDto {
  id!: string;
  email!: string;
  role!: string;
  createdAt!: Date;
  updatedAt!: Date;
}
