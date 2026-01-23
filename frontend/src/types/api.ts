/**
 * Common API Types
 *
 * Shared TypeScript interfaces for API communication
 * per CODING_STANDARDS.md type definitions
 */

/**
 * Standard API error response shape
 */
export interface ApiError {
  message: string;
  statusCode?: number;
  error?: string;
  details?: Record<string, unknown>;
}

/**
 * API error with axios response
 */
export interface AxiosApiError {
  response?: {
    status?: number;
    data?: ApiError;
  };
  message?: string;
}

/**
 * Paginated API response
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/**
 * Simple list response (non-paginated)
 */
export interface ListResponse<T> {
  data: T[];
  count: number;
}

/**
 * Standard success response
 */
export interface SuccessResponse {
  success: boolean;
  message: string;
}

/**
 * Response with ID (for create operations)
 */
export interface CreateResponse {
  id: string;
  message?: string;
}

/**
 * Standard pagination params for API requests
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

/**
 * Standard sort params
 */
export interface SortParams {
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Standard filter params
 */
export interface FilterParams extends PaginationParams, SortParams {
  search?: string;
  status?: string;
  [key: string]: unknown;
}

/**
 * API mutation options (for React Query)
 */
export interface MutationCallbacks<TData = unknown, TError = AxiosApiError> {
  onSuccess?: (data: TData) => void;
  onError?: (error: TError) => void;
  onSettled?: () => void;
}

/**
 * Auth response (login/register)
 */
export interface AuthApiResponse {
  user: {
    id: string;
    email: string;
    role: string;
    username?: string;
  };
  message?: string;
  // Note: tokens are in httpOnly cookies, not in response body
}

/**
 * Age verification response
 */
export interface AgeVerificationResponse {
  verified: boolean;
  message?: string;
  expiresIn?: string;
}

/**
 * Type guard for API errors
 */
export function isApiError(error: unknown): error is AxiosApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  );
}

/**
 * Extract error message from API error
 */
export function getErrorMessage(error: unknown, fallback = 'An error occurred'): string {
  if (isApiError(error)) {
    return error.response?.data?.message || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === 'string') {
    return error;
  }
  return fallback;
}
