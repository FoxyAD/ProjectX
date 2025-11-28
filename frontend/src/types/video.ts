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
