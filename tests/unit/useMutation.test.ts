import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest';
import useSWRMutation from 'swr/mutation';
import { useSWRConfig } from 'swr';
import { useMutation } from '@/hooks/useMutation';

vi.mock('swr/mutation', () => ({
    default: vi.fn(),
}));

vi.mock('swr', () => ({
    useSWRConfig: vi.fn(),
}));

const mockedUseSWRMutation = useSWRMutation as unknown as Mock;
const mockedUseSWRConfig = useSWRConfig as Mock;

describe('useMutation', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.unstubAllGlobals();
    });

    it('executes trigger and revalidates configured paths', async () => {
        const triggerMock = vi.fn().mockResolvedValue({ data: { id: 10 } });
        const mutateMock = vi.fn().mockResolvedValue(undefined);

        mockedUseSWRConfig.mockReturnValue({ mutate: mutateMock });
        mockedUseSWRMutation.mockReturnValue({
            trigger: triggerMock,
            data: null,
            error: null,
            isMutating: false,
        });

        const { result } = renderHook(() =>
            useMutation<{ data: { id: number } }, { title: string }>({
                path: '/todos',
                method: 'POST',
                revalidatePaths: ['/api/todos', 'todos/stats'],
            })
        );

        const response = await result.current.execute({ title: 'Write tests' });

        expect(mockedUseSWRMutation).toHaveBeenCalledWith('/todos', expect.any(Function));
        expect(triggerMock).toHaveBeenCalledWith(
            {
                body: { title: 'Write tests' },
                method: 'POST',
            },
            undefined
        );

        expect(mutateMock).toHaveBeenNthCalledWith(1, '/api/todos');
        expect(mutateMock).toHaveBeenNthCalledWith(2, '/todos/stats');
        expect(response).toEqual({ data: { id: 10 } });
    });

    it('surfaces API message when mutation fetcher receives an error response', async () => {
        let capturedFetcher:
            | ((
                requestUrl: string,
                payload: { arg: { body?: { completed: boolean }; method: 'PATCH' } }
            ) => Promise<unknown>)
            | undefined;

        mockedUseSWRConfig.mockReturnValue({ mutate: vi.fn() });
        mockedUseSWRMutation.mockImplementation((_key, fetcher) => {
            capturedFetcher = fetcher;
            return {
                trigger: vi.fn(),
                data: null,
                error: null,
                isMutating: false,
            };
        });

        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 400,
            statusText: 'Bad Request',
            headers: {
                get: () => 'application/json',
            },
            json: vi.fn().mockResolvedValue({
                error: {
                    message: 'Validation failed',
                },
            }),
        });

        vi.stubGlobal('fetch', fetchMock);

        renderHook(() =>
            useMutation<{ data: { id: number } }, { completed: boolean }>({
                path: '/todos/1',
                method: 'PATCH',
            })
        );

        await expect(
            capturedFetcher?.('/todos/1', {
                arg: {
                    method: 'PATCH',
                    body: { completed: true },
                },
            })
        ).rejects.toThrow('Validation failed');

        expect(fetchMock).toHaveBeenCalledWith('/todos/1', {
            method: 'PATCH',
            headers: {
                'Accept-Version': '1.x',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ completed: true }),
        });
    });
});
