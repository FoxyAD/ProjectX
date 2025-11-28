/**
 * Category Slug Value Object
 * 
 * URL-friendly identifier for categories
 */

export class CategorySlug {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  public static create(name: string): CategorySlug {
    // Convert to slug: lowercase, replace spaces with hyphens, remove special chars
    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');

    if (!slug || slug.length < 2) {
      throw new Error('Slug must be at least 2 characters');
    }

    return new CategorySlug(slug);
  }

  public static fromString(value: string): CategorySlug {
    if (!value || value.length < 2) {
      throw new Error('Slug must be at least 2 characters');
    }
    return new CategorySlug(value);
  }

  get value(): string {
    return this._value;
  }

  equals(other: CategorySlug): boolean {
    if (!other) return false;
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
