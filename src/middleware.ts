import { NextResponse, type NextRequest } from 'next/server';

/**
 * Security middleware for CORS and security headers
 * Applied to all routes via config.matcher below
 */
export function middleware(request: NextRequest) {
    const response = NextResponse.next();

    // ========== SECURITY HEADERS ==========

    /**
     * Content-Security-Policy: Prevent XSS and clickjacking
     * Restricts script sources and resource loading
     */
    response.headers.set(
        'Content-Security-Policy',
        "default-src 'self'; " +
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " + // unsafe-inline needed for Next.js and Tailwind
        "style-src 'self' 'unsafe-inline'; " + // unsafe-inline for Tailwind CSS
        "font-src 'self' data: https://fonts.gstatic.com; " +
        "img-src 'self' data: https:; " +
        "connect-src 'self' http://localhost:3000; " +
        "frame-ancestors 'none'; " + // Prevent clickjacking
        "base-uri 'self'; " +
        "form-action 'self'"
    );

    /**
     * X-Content-Type-Options: Prevent MIME type sniffing
     * Forces browser to respect Content-Type header
     */
    response.headers.set('X-Content-Type-Options', 'nosniff');

    /**
     * X-Frame-Options: Prevent clickjacking
     * DENY prevents any framing of the application
     */
    response.headers.set('X-Frame-Options', 'DENY');

    /**
     * Referrer-Policy: Control referrer information leakage
     * strict-no-referrer prevents sending referrer to any origin
     */
    response.headers.set('Referrer-Policy', 'strict-no-referrer');

    /**
     * Permissions-Policy: Control browser features
     * Restricts access to sensitive APIs
     */
    response.headers.set(
        'Permissions-Policy',
        'camera=(), microphone=(), geolocation=(), payment=()'
    );

    /**
     * X-XSS-Protection: Legacy XSS protection (mostly for old browsers)
     * Modern CSP is the primary defense
     */
    response.headers.set('X-XSS-Protection', '1; mode=block');

    // ========== CORS HEADERS ==========
    /**
     * CORS configuration: Allow same-origin requests only
     * For localhost development, allow http://localhost:3000
     * Can be extended with ALLOWED_ORIGINS environment variable
     */
    const origin = request.headers.get('origin');
    const allowedOrigins = process.env.ALLOWED_ORIGINS
        ? process.env.ALLOWED_ORIGINS.split(',')
        : ['http://localhost:3000', 'http://localhost:3001'];

    if (origin && allowedOrigins.includes(origin)) {
        response.headers.set('Access-Control-Allow-Origin', origin);
        response.headers.set(
            'Access-Control-Allow-Methods',
            'GET, POST, PUT, DELETE, OPTIONS, PATCH'
        );
        response.headers.set(
            'Access-Control-Allow-Headers',
            'Content-Type, Authorization'
        );
        response.headers.set('Access-Control-Allow-Credentials', 'true');
        response.headers.set('Access-Control-Max-Age', '86400'); // 24 hours
    }

    // Handle preflight OPTIONS requests
    if (request.method === 'OPTIONS') {
        return new NextResponse(null, {
            status: 200,
            headers: response.headers,
        });
    }

    return response;
}

/**
 * Matcher configuration: Apply middleware to specific routes
 * Excludes static files, images, fonts, and Next.js internals
 */
export const config = {
    matcher: [
        // Apply to all routes except:
        '/((?!_next|static|public|favicon\\.ico|robots\\.txt).*)',
    ],
};
