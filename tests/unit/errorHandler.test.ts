import { afterEach, describe, expect, it, vi } from 'vitest';
import { getErrorDetails, logError } from '@/lib/errorHandler';

describe('errorHandler', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('returns cause and stack in development for Error values', () => {
        const error = new Error('Database unavailable');

        const details = getErrorDetails(error, true);

        expect(details).toEqual(
            expect.objectContaining({
                cause: 'Database unavailable',
            })
        );
        expect(details?.stack).toContain('Error: Database unavailable');
    });

    it('uses generic cause and no stack for non-Error development values', () => {
        const details = getErrorDetails({ message: 'opaque' }, true);

        expect(details).toEqual({
            cause: 'An error occurred',
            stack: undefined,
        });
    });

    it('returns undefined in production mode', () => {
        const details = getErrorDetails(new Error('Sensitive details'), false);

        expect(details).toBeUndefined();
    });

    it('logs full error object in development', () => {
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
        const error = new Error('Request timed out');

        logError('todos:update', error, true);

        expect(errorSpy).toHaveBeenCalledWith('[todos:update]', error);
    });

    it('logs only message in production for Error values', () => {
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

        logError('todos:delete', new Error('Permission denied'), false);

        expect(errorSpy).toHaveBeenCalledWith('[todos:delete] Permission denied');
    });

    it('stringifies non-Error values in production logs', () => {
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

        logError('todos:create', 404, false);

        expect(errorSpy).toHaveBeenCalledWith('[todos:create] 404');
    });
});