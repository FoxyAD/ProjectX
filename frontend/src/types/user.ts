/**
 * User Types
 * 
 * Centralized user-related TypeScript types per CODING_STANDARDS.md
 * Shared across components to avoid duplication
 */

/**
 * User role enum
 */
export type UserRole = 'USER' | 'ADMIN' | 'MODERATOR' | 'CREATOR';

/**
 * User interface
 * Represents authenticated user data
 */
export interface User {
  id: string;
  email: string;
  username?: string;
  role: UserRole;
  avatar?: string;
  createdAt: string;
  isCreator?: boolean;
  isEmailVerified?: boolean;
}

/**
 * User profile interface
 * Extended user data for profile pages
 */
export interface UserProfile extends User {
  bio?: string;
  website?: string;
  socialLinks?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
  videosCount?: number;
  followersCount?: number;
  followingCount?: number;
}

/**
 * Auth response from login/register
 */
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

/**
 * Login credentials
 */
export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Registration data
 */
export interface RegisterData {
  email: string;
  password: string;
  username?: string;
  role?: UserRole;
}

/**
 * Update profile data
 */
export interface UpdateProfileData {
  username?: string;
  bio?: string;
  website?: string;
  avatar?: File;
}

/**
 * Creator application data
 */
export interface CreatorApplication {
  id: string;
  userId: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}
