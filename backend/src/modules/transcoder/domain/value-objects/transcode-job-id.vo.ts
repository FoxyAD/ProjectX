/**
 * TranscodeJob ID Value Object
 * 
 * DDD: Identity for TranscodeJob aggregate
 * - UUID format
 * - Immutable
 */

import { ValueObject } from '@shared/domain/value-object';
import { v4 as uuidv4 } from 'uuid';

interface TranscodeJobIdProps {
  value: string;
}

export class TranscodeJobId extends ValueObject<TranscodeJobIdProps> {
  private constructor(props: TranscodeJobIdProps) {
    super(props);
  }

  public static create(id?: string): TranscodeJobId {
    return new TranscodeJobId({ value: id || uuidv4() });
  }

  public static fromString(id: string): TranscodeJobId {
    if (!id || id.length === 0) {
      throw new Error('TranscodeJob ID cannot be empty');
    }
    return new TranscodeJobId({ value: id });
  }

  get value(): string {
    return this.props.value;
  }

  public toString(): string {
    return this.value;
  }
}
