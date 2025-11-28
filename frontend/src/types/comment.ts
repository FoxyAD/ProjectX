/**
 * Comment Types
 * 
 * Centralized comment-related TypeScript types per CODING_STANDARDS.md
 * Shared across components to avoid duplication
 */

/**
 * Comment reaction type
 */
export type CommentReaction = 'like' | 'dislike' | null;

/**
 * Comment interface
 * Represents a video comment
 */
export interface Comment {
  id: string;
  videoId: string;
  userId: string;
  content: string;
  parentId: string | null;
  createdAt: string;
  updatedAt?: string;
  
  // User info (populated by backend)
  user?: {
    id: string;
    username: string;
    avatar?: string;
  };
  
  // Engagement metrics
  likesCount?: number;
  dislikesCount?: number;
  repliesCount?: number;
  
  // User's reaction to this comment
  userReaction?: CommentReaction;
  
  // Nested replies (if populated)
  replies?: Comment[];
}

/**
 * Create comment data
 */
export interface CreateCommentData {
  videoId: string;
  content: string;
  parentId?: string;
}

/**
 * Update comment data
 */
export interface UpdateCommentData {
  content: string;
}

/**
 * Comment with nested structure
 * Used for displaying threaded comments
 */
export interface CommentWithReplies extends Comment {
  replies: Comment[];
  replyCount: number;
}

/**
 * Comment sort options
 */
export type CommentSortOption = 'newest' | 'oldest' | 'popular';

/**
 * Comment filter params
 */
export interface CommentFilterParams {
  videoId: string;
  limit?: number;
  offset?: number;
  sortBy?: CommentSortOption;
  parentId?: string | null;
}
