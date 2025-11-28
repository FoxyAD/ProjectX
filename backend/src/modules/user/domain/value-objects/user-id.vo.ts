/**
 * User ID Value Object
 * 
 * DDD: Identity for User aggregate
 * - UUID format
 * - Immutable
 * - Validates format
 */

import { ValueObject } from '@shared/domain/value-object';
import { v4 as uuidv4, validate as uuidValidate } from 'uuid';

interface UserIdProps {
  value: string;
}

export class UserId extends ValueObject<UserIdProps> {
  private constructor(props: UserIdProps) {
    super(props);
  }

  public static generate(): UserId {
    return new UserId({ value: uuidv4() });
  }

  public static fromString(id: string): UserId {
    if (!uuidValidate(id)) {
      throw new Error(`Invalid User ID format: ${id}`);
    }
    return new UserId({ value: id });
  }

  get value(): string {
    return this.props.value;
  }

  public toString(): string {
    return this.value;
  }
}
