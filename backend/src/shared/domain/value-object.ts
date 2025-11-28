/**
 * Value Object Base Class
 * 
 * DDD Pattern: Value Objects are immutable and have no identity.
 * - Equality by value (not by ID)
 * - Immutable (cannot change after creation)
 * - Replaceable (create new instance for changes)
 * 
 * Reference: INDEX.md - DDD Implementation Guide, Section 1
 */

export abstract class ValueObject<T> {
  protected readonly props: T;

  constructor(props: T) {
    this.props = Object.freeze(props);
  }

  // Equality by value (deep comparison)
  public equals(other: ValueObject<T>): boolean {
    if (other === null || other === undefined) {
      return false;
    }
    if (this === other) {
      return true;
    }
    return JSON.stringify(this.props) === JSON.stringify(other.props);
  }
}
