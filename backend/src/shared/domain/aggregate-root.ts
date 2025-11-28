/**
 * Aggregate Root Base Class
 * 
 * DDD Pattern: Aggregate Root is the entry point to an aggregate.
 * - Has identity (ID)
 * - Manages domain events
 * - Encapsulates business logic
 * 
 * Reference: INDEX.md - DDD Implementation Guide
 */

import { IDomainEvent } from './domain-event.interface';

export abstract class AggregateRoot<T> {
  protected readonly _id: T;
  private _domainEvents: IDomainEvent[] = [];

  constructor(id: T) {
    this._id = id;
  }

  get id(): T {
    return this._id;
  }

  get domainEvents(): IDomainEvent[] {
    return this._domainEvents;
  }

  protected addDomainEvent(event: IDomainEvent): void {
    this._domainEvents.push(event);
  }

  public clearEvents(): void {
    this._domainEvents = [];
  }

  // Equality by ID
  public equals(other: AggregateRoot<T>): boolean {
    if (other === null || other === undefined) {
      return false;
    }
    if (this === other) {
      return true;
    }
    // Handle Value Object IDs (have equals method)
    if (typeof (this._id as any).equals === 'function') {
      return (this._id as any).equals(other._id);
    }
    // Fallback to direct comparison for primitives
    return this._id === other._id;
  }
}
