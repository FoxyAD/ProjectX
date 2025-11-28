/**
 * Get Tag By Slug Query
 * 
 * CQRS: Query to retrieve tag by slug
 */

export class GetTagBySlugQuery {
  constructor(public readonly slug: string) {}
}
