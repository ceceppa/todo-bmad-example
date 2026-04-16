import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest';
import useSWR from 'swr';
import { useFetch } from '@/hooks/useFetch';

vi.mock('swr', () => ({
    default: vi.fn(),
}));

const mockedUseSWR = useSWR as unknown as Mock;

describe('useFetch', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.unstubAllGlobals();
    });

    it('passes null key when immediate is false', () => {
        const mutateMock = vi.fn();

        mockedUseSWR.mockReturnValue({
            data: undefined,
            error: null,
            isLoading: false,
            isValidating: false,
            mutate: mutateMock,
        });

        const { result } = renderHook(() =>
            useFetch<{ id: number }>({ path: '/todos', immediate: false })
        );

        expect(mockedUseSWR).toHaveBeenCalledWith(null, expect.any(Function));
        expect(result.current.data).toBeNull();
        expect(result.current.error).toBeNull();
    });

    it('uses SWR fetcher with API headers and exposes refetch', async () => {
        const mutateMock = vi.fn();
        let capturedFetcher: ((requestUrl: string) => Promise<{ id: number }>) | undefined;

        mockedUseSWR.mockImplementation((_key, fetcher) => {
            capturedFetcher = fetcher;
            return {
                data: { id: 1 },
                error: null,
                isLoading: false,
                isValidating: false,
                mutate: mutateMock,
            };
        });

        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            statusText: 'OK',
            headers: {
                get: () => 'application/json',
            },
            json: vi.fn().mockResolvedValue({ id: 123 }),
        });

        vi.stubGlobal('fetch', fetchMock);

        const { result } = renderHook(() => useFetch<{ id: number }>({ path: '/todos' }));

        expect(mockedUseSWR).toHaveBeenCalledWith('/todos', expect.any(Function));

        const payload = await capturedFetcher?.('/todos');
        expect(payload).toEqual({ id: 123 });

        expect(fetchMock).toHaveBeenCalledWith('/todos', {
            headers: {
                'Accept-Version': '1.x',
                'Content-Type': 'application/json',
            },
        });

        await result.current.refetch();
        expect(mutateMock).toHaveBeenCalledTimes(1);
    });
});
