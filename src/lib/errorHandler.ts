/**
 * Environment-aware error handling utility
 * Exposes detailed errors in development for debugging
 * Returns generic errors in production for security
 */

export function getErrorDetails(
    error: unknown,
    isDevelopment: boolean = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test'
) {
    const errorMessage = error instanceof Error ? error.message : 'An error occurred';

    if (isDevelopment) {
        // Development: expose full error details for debugging
        const stack = error instanceof Error ? error.stack : undefined;
        return {
            cause: errorMessage,
            stack, // Stack trace only in development
        };
    }

    // Production: return generic error (never expose internals)
    return undefined;
}

/**
 * Log error securely
 * In production, avoids logging sensitive details that might be captured
 * In development/test, logs full details for debugging
 */
export function logError(
    context: string,
    error: unknown,
    isDevelopment: boolean = process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test'
) {
    if (isDevelopment) {
        console.error(`[${context}]`, error);
    } else {
        // Production: log only minimal info
        const message = error instanceof Error ? error.message : String(error);
        console.error(`[${context}] ${message}`);
    }
}
