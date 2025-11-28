/**
 * GrabJob ID Value Object
 * 
 * DDD: Identity for GrabJob aggregate
 * - UUID format
 * - Immutable
 * 
 * Reference: DDD patterns - Identity Value Object
 */

import { ValueObject } from '@shared/domain/value-object';
import { v4 as uuidv4 } from 'uuid';

interface GrabJobIdProps {
  value: string;
}

export class GrabJobId extends ValueObject<GrabJobIdProps> {
  private constructor(props: GrabJobIdProps) {
    super(props);
  }

  public static create(id?: string): GrabJobId {
    return new GrabJobId({ value: id || uuidv4() });
  }

  public static fromString(id: string): GrabJobId {
    if (!id || id.length === 0) {
      throw new Error('GrabJob ID cannot be empty');
    }
    return new GrabJobId({ value: id });
  }

  get value(): string {
    return this.props.value;
  }

  public toString(): string {
    return this.value;
  }
}
