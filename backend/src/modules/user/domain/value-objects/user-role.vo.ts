/**
 * User Role Value Object
 * 
 * DDD: User role with permissions logic
 * - USER (default)
 * - CREATOR (V1.1)
 * - MODERATOR (V1.2)
 * - ADMIN
 * 
 * Reference: ADR-010 - Role-Based Access Control (RBAC)
 */

import { ValueObject } from '@shared/domain/value-object';

export enum UserRoleEnum {
  USER = 'USER',
  CREATOR = 'CREATOR',
  MODERATOR = 'MODERATOR',
  ADMIN = 'ADMIN',
}

interface UserRoleProps {
  role: UserRoleEnum;
}

export class UserRole extends ValueObject<UserRoleProps> {
  private constructor(props: UserRoleProps) {
    super(props);
  }

  public static user(): UserRole {
    return new UserRole({ role: UserRoleEnum.USER });
  }

  public static creator(): UserRole {
    return new UserRole({ role: UserRoleEnum.CREATOR });
  }

  public static moderator(): UserRole {
    return new UserRole({ role: UserRoleEnum.MODERATOR });
  }

  public static admin(): UserRole {
    return new UserRole({ role: UserRoleEnum.ADMIN });
  }

  public static fromString(role: string): UserRole {
    const upperRole = role.toUpperCase();
    if (!Object.values(UserRoleEnum).includes(upperRole as UserRoleEnum)) {
      throw new Error(`Invalid user role: ${role}`);
    }
    return new UserRole({ role: upperRole as UserRoleEnum });
  }

  // Permission checks (ADR-010)
  public canUploadVideos(): boolean {
    return this.props.role === UserRoleEnum.CREATOR || this.props.role === UserRoleEnum.ADMIN;
  }

  public canModerate(): boolean {
    return this.props.role === UserRoleEnum.MODERATOR || this.props.role === UserRoleEnum.ADMIN;
  }

  public isAdmin(): boolean {
    return this.props.role === UserRoleEnum.ADMIN;
  }

  get value(): string {
    return this.props.role;
  }

  public toString(): string {
    return this.value;
  }
}
