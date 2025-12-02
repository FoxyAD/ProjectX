/**
 * Category Entity (Aggregate Root)
 * 
 * Represents a video category (e.g., "Amateur", "Professional", "Fetish")
 * Domain-Driven Design pattern
 */

import { CategoryId } from '../value-objects/category-id.vo';
import { CategorySlug } from '../value-objects/category-slug.vo';

interface CategoryProps {
  id: CategoryId;
  name: string;
  slug: CategorySlug;
  description?: string;
  videoCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Category {
  private props: CategoryProps;

  private constructor(props: CategoryProps) {
    this.props = props;
  }

  /**
   * Factory method - Create new category
   */
  public static create(name: string, description?: string): Category {
    const id = CategoryId.generate();
    const slug = CategorySlug.create(name);

    return new Category({
      id,
      name,
      slug,
      description,
      videoCount: 0,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Restore from database
   */
  public static restore(
    id: string,
    name: string,
    slug: string,
    description: string | null,
    videoCount: number,
    isActive: boolean,
    createdAt: Date,
    updatedAt: Date,
  ): Category {
    return new Category({
      id: CategoryId.fromString(id),
      name,
      slug: CategorySlug.fromString(slug),
      description: description || undefined,
      videoCount,
      isActive,
      createdAt,
      updatedAt,
    });
  }

  /**
   * Update category details
   */
  public update(name: string, description?: string): void {
    this.props.name = name;
    this.props.slug = CategorySlug.create(name);
    this.props.description = description;
    this.props.updatedAt = new Date();
  }

  /**
   * Increment video count when video is added to category
   * @param count - Number to increment by (default: 1)
   */
  public incrementVideoCount(count: number = 1): void {
    this.props.videoCount += count;
    this.props.updatedAt = new Date();
  }

  /**
   * Decrement video count when video is removed from category
   * @param count - Number to decrement by (default: 1)
   */
  public decrementVideoCount(count: number = 1): void {
    this.props.videoCount = Math.max(0, this.props.videoCount - count);
    this.props.updatedAt = new Date();
  }

  /**
   * Deactivate category
   */
  public deactivate(): void {
    this.props.isActive = false;
    this.props.updatedAt = new Date();
  }

  /**
   * Activate category
   */
  public activate(): void {
    this.props.isActive = true;
    this.props.updatedAt = new Date();
  }

  // Getters
  get id(): CategoryId {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get slug(): CategorySlug {
    return this.props.slug;
  }

  get description(): string | undefined {
    return this.props.description;
  }

  get videoCount(): number {
    return this.props.videoCount;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }
}
