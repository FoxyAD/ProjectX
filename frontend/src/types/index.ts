/**
 * Types Index
 * 
 * Central export point for all TypeScript types per CODING_STANDARDS.md
 * Import types from here instead of individual files
 * 
 * @example
 * ```typescript
 * import type { User, Video, Comment } from '@/types';
 * ```
 */

// User types
export type {
  User,
  UserRole,
  UserProfile,
  AuthResponse,
  LoginCredentials,
  RegisterData,
  UpdateProfileData,
  CreatorApplication,
} from './user';

// Video types
export type {
  Video,
  VideoStatus,
  VideoQuality,
  VideoPrivacy,
  ContentRating,
  CreateVideoData,
  UpdateVideoData,
  VideoWithCreator,
  VideoFilterParams,
  VideoSortOption,
} from './video';

// Comment types
export type {
  Comment,
  CommentReaction,
  CreateCommentData,
  UpdateCommentData,
  CommentWithReplies,
  CommentSortOption,
  CommentFilterParams,
} from './comment';

// Category types
export type {
  Category,
  Tag,
  CreateCategoryData,
  UpdateCategoryData,
  CreateTagData,
  CategoryWithVideos,
  TagWithVideos,
} from './category';

// Admin types
export type {
  DashboardStats,
  SystemHealth,
  ActivityItem,
  ModerationQueueItem,
  TranscodingSettings,
  StorageSettings,
  NSFWSettings,
  GrabberJob,
  CrawlerConfig,
  AdminActionLog,
  UserAction,
  VideoAction,
  CommentAction,
} from './admin';

// API types
export type {
  ApiError,
  AxiosApiError,
  PaginatedResponse,
  ListResponse,
  SuccessResponse,
  CreateResponse,
  PaginationParams,
  SortParams,
  FilterParams,
  MutationCallbacks,
  AuthApiResponse,
  AgeVerificationResponse,
} from './api';

export { isApiError, getErrorMessage } from './api';
