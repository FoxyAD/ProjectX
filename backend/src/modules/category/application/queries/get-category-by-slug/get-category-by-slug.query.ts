/**
 * Get Category By Slug Query
 * 
 * CQRS: Query to retrieve category by slug
 */

export class GetCategoryBySlugQuery {
  constructor(public readonly slug: string) {}
}
