/**
 * Video Type Definitions
 * Shared TypeScript interfaces for video data
 */

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  hlsUrl?: string;
  duration: number;
  viewsCount: number;
  likesCount?: number;
  dislikesCount?: number;
  createdAt: string;
  updatedAt?: string;
  status?: 'processing' | 'ready' | 'failed';
  quality?: string;
  creator?: {
    id: string;
    username: string;
    email?: string;
  };
  uploadedBy?: string;
}

export interface VideoWithCreator extends Video {
  creator: {
    id: string;
    username: string;
    email?: string;
  };
}

export interface Comment {
  id: string;
  content: string;
  userId: string;
  videoId: string;
  parentId?: string;
  createdAt: string;
  updatedAt?: string;
  videoTitle?: string;
  user?: {
    id: string;
    username: string;
  };
}

export interface GrabJob {
  id: string;
  url: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoId?: string;
  error?: string;
  createdAt: string;
  completedAt?: string;
}

export interface ApiError {
  message: string;
  statusCode?: number;
  error?: string;
}

// Video enums and types
export type VideoStatus = 'processing' | 'ready' | 'failed' | 'pending';
export type VideoQuality = '360p' | '480p' | '720p' | '1080p' | '4k';
export type VideoPrivacy = 'public' | 'private' | 'unlisted';
export type ContentRating = 'general' | 'mature' | 'adult';
export type VideoSortOption = 'newest' | 'oldest' | 'popular' | 'trending';

export interface CreateVideoData {
  title: string;
  description?: string;
  privacy?: VideoPrivacy;
  contentRating?: ContentRating;
}

export interface UpdateVideoData {
  title?: string;
  description?: string;
  privacy?: VideoPrivacy;
  contentRating?: ContentRating;
  thumbnailUrl?: string;
}

export interface VideoFilterParams {
  status?: VideoStatus;
  privacy?: VideoPrivacy;
  contentRating?: ContentRating;
  creatorId?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort?: VideoSortOption;
}
