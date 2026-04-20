import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/server', () => {
    class MockNextResponse {
        headers: Headers;
        status: number;

        constructor(_body?: unknown, init?: { status?: number; headers?: Headers }) {
            this.headers = new Headers(init?.headers);
            this.status = init?.status ?? 200;
        }

        static next() {
            return new MockNextResponse();
        }
    }

    return { NextResponse: MockNextResponse };
});

import { config, middleware } from '@/middleware';

function makeRequest(method = 'GET', origin?: string) {
    const headers = new Headers();

    if (origin) {
        headers.set('origin', origin);
    }

    return {
        method,
        headers,
    } as unknown as Parameters<typeof middleware>[0];
}

describe('middleware', () => {
    afterEach(() => {
        delete process.env.ALLOWED_ORIGINS;
    });

    it('sets baseline security headers for non-preflight requests', () => {
        const response = middleware(makeRequest('GET'));

        expect(response.headers.get('Content-Security-Policy')).toContain("default-src 'self'");
        expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
        expect(response.headers.get('X-Frame-Options')).toBe('DENY');
        expect(response.headers.get('Referrer-Policy')).toBe('strict-no-referrer');
        expect(response.headers.get('Permissions-Policy')).toBe(
            'camera=(), microphone=(), geolocation=(), payment=()'
        );
        expect(response.headers.get('X-XSS-Protection')).toBe('1; mode=block');
    });

    it('adds CORS headers for default allowed localhost origin', () => {
        const response = middleware(makeRequest('GET', 'http://localhost:3000'));

        expect(response.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:3000');
        expect(response.headers.get('Access-Control-Allow-Methods')).toBe(
            'GET, POST, PUT, DELETE, OPTIONS, PATCH'
        );
        expect(response.headers.get('Access-Control-Allow-Headers')).toBe('Content-Type, Authorization');
        expect(response.headers.get('Access-Control-Allow-Credentials')).toBe('true');
        expect(response.headers.get('Access-Control-Max-Age')).toBe('86400');
    });

    it('does not add CORS headers for disallowed origins', () => {
        const response = middleware(makeRequest('GET', 'https://evil.example.com'));

        expect(response.headers.get('Access-Control-Allow-Origin')).toBeNull();
        expect(response.headers.get('Access-Control-Allow-Methods')).toBeNull();
    });

    it('respects ALLOWED_ORIGINS when provided', () => {
        process.env.ALLOWED_ORIGINS = 'https://app.example.com,https://admin.example.com';

        const allowed = middleware(makeRequest('GET', 'https://admin.example.com'));
        const disallowed = middleware(makeRequest('GET', 'http://localhost:3000'));

        expect(allowed.headers.get('Access-Control-Allow-Origin')).toBe('https://admin.example.com');
        expect(disallowed.headers.get('Access-Control-Allow-Origin')).toBeNull();
    });

    it('returns a 200 preflight response for OPTIONS requests', () => {
        const response = middleware(makeRequest('OPTIONS', 'http://localhost:3000'));

        expect(response.status).toBe(200);
        expect(response.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:3000');
    });

    it('exports middleware matcher config', () => {
        expect(config.matcher).toContain('/((?!_next|static|public|favicon\\.ico|robots\\.txt).*)');
    });
});