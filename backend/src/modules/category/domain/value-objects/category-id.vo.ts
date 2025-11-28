/**
 * Category ID Value Object
 * 
 * Unique identifier for Category aggregate
 */

import { v4 as uuidv4, validate as uuidValidate } from 'uuid';

export class CategoryId {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  public static create(value: string): CategoryId {
    if (!uuidValidate(value)) {
      throw new Error(`Invalid CategoryId: ${value}`);
    }
    return new CategoryId(value);
  }

  public static generate(): CategoryId {
    return new CategoryId(uuidv4());
  }

  public static fromString(value: string): CategoryId {
    return CategoryId.create(value);
  }

  get value(): string {
    return this._value;
  }

  equals(other: CategoryId): boolean {
    if (!other) return false;
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
