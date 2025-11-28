/**
 * Category & Tag Types
 * 
 * Centralized category and tag TypeScript types per CODING_STANDARDS.md
 * Used for video categorization and filtering
 */

/**
 * Category interface
 */
export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  thumbnailUrl?: string;
  videoCount?: number;
  isActive: boolean;
  order?: number;
  createdAt: string;
  updatedAt?: string;
}

/**
 * Tag interface
 */
export interface Tag {
  id: string;
  name: string;
  slug: string;
  videoCount?: number;
  isActive: boolean;
  createdAt: string;
}

/**
 * Create category data
 */
export interface CreateCategoryData {
  name: string;
  slug: string;
  description?: string;
  thumbnailUrl?: string;
  isActive?: boolean;
  order?: number;
}

/**
 * Update category data
 */
export interface UpdateCategoryData {
  name?: string;
  description?: string;
  thumbnailUrl?: string;
  isActive?: boolean;
  order?: number;
}

/**
 * Create tag data
 */
export interface CreateTagData {
  name: string;
  slug: string;
  isActive?: boolean;
}

/**
 * Category with videos
 */
export interface CategoryWithVideos extends Category {
  videos: Array<{
    id: string;
    title: string;
    thumbnailUrl: string;
    duration: number;
    viewsCount: number;
  }>;
}

/**
 * Tag with videos
 */
export interface TagWithVideos extends Tag {
  videos: Array<{
    id: string;
    title: string;
    thumbnailUrl: string;
    duration: number;
    viewsCount: number;
  }>;
}
