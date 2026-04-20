/**
 * Standard API response envelope
 * Success: { success: true, data: T }
 * Error: { success: false, error: { code: string; message: string; details?: unknown } }
 */

export type ApiResponse<T> =
  | { success: true; data: T; error?: never }
  | {
    success: false;
    data?: never;
    error: { code: string; message: string; details?: unknown };
  };

export function successResponse<T>(data: T): ApiResponse<T> {
  return { success: true, data };
}

export function errorResponse(
  code: string,
  message: string,
  details?: unknown
): ApiResponse<never> {
  return {
    success: false,
    error: { code, message, details },
  };
}
