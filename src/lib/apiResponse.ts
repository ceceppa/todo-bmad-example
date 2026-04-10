/**
 * Standard API response envelope
 * Success: { data: T }
 * Error: { error: { code: string; message: string; details?: unknown } }
 */

export type ApiResponse<T> =
  | { data: T; error?: never }
  | { data?: never; error: { code: string; message: string; details?: unknown } };

export function successResponse<T>(data: T): ApiResponse<T> {
  return { data };
}

export function errorResponse(
  code: string,
  message: string,
  details?: unknown
): ApiResponse<never> {
  return {
    error: { code, message, details },
  };
}
