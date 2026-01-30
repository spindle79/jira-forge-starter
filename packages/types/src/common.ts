/**
 * Common utility types used across the monorepo
 * @packageDocumentation
 */

/**
 * Result type for operations that can succeed or fail
 * @template T - The type of the success value
 * @template E - The type of the error (defaults to Error)
 *
 * @example
 * ```ts
 * async function fetchData(): Promise<Result<string>> {
 *   try {
 *     const data = await api.get('/data');
 *     return { success: true, data };
 *   } catch (error) {
 *     return { success: false, error: error as Error };
 *   }
 * }
 * ```
 */
export type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E };

/**
 * API response wrapper
 * @template T - The type of the response data
 *
 * @example
 * ```ts
 * const response: ApiResponse<User> = {
 *   data: { id: '1', name: 'John' },
 *   meta: { timestamp: new Date().toISOString() }
 * };
 * ```
 */
export interface ApiResponse<T> {
  /** Response data */
  data: T;
  /** Response metadata */
  meta?: {
    /** Timestamp of the response */
    timestamp: string;
    /** Request ID for tracking */
    requestId?: string;
  };
}

/**
 * API error structure
 *
 * @example
 * ```ts
 * const error: ApiError = {
 *   code: 404,
 *   message: 'Resource not found',
 *   details: { resourceId: '123' }
 * };
 * ```
 */
export interface ApiError {
  /** HTTP status code */
  code: number;
  /** Error message */
  message: string;
  /** Additional error details */
  details?: Record<string, unknown>;
}

/**
 * Pagination parameters
 *
 * @example
 * ```ts
 * const params: PaginationParams = {
 *   page: 1,
 *   limit: 50
 * };
 * ```
 */
export interface PaginationParams {
  /** Page number (1-indexed) */
  page: number;
  /** Number of items per page */
  limit: number;
}

/**
 * Paginated response wrapper
 * @template T - The type of items in the response
 *
 * @example
 * ```ts
 * const response: PaginatedResponse<Issue> = {
 *   items: [issue1, issue2],
 *   pagination: {
 *     page: 1,
 *     limit: 50,
 *     total: 100,
 *     totalPages: 2
 *   }
 * };
 * ```
 */
export interface PaginatedResponse<T> {
  /** Array of items */
  items: T[];
  /** Pagination metadata */
  pagination: {
    /** Current page number */
    page: number;
    /** Items per page */
    limit: number;
    /** Total number of items */
    total: number;
    /** Total number of pages */
    totalPages: number;
  };
}

/**
 * Base entity with common fields
 *
 * @example
 * ```ts
 * interface User extends BaseEntity {
 *   name: string;
 *   email: string;
 * }
 * ```
 */
export interface BaseEntity {
  /** Unique identifier */
  id: string;
  /** Creation timestamp */
  createdAt: string;
  /** Last update timestamp */
  updatedAt: string;
}
