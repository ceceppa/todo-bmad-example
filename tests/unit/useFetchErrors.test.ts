import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useFetch } from '@/hooks/useFetch'
import * as apiClient from '@/lib/apiClient'

vi.mock('@/lib/apiClient')

describe('useFetch - Error Handling', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should handle network timeout gracefully', async () => {
        // Arrange: Mock fetch to timeout
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos')
        global.fetch = vi.fn().mockRejectedValueOnce(new Error('fetch timeout'))

        // Act
        const { result } = renderHook(() => useFetch('/todos'))

        // Assert: Should be in loading state initially
        expect(result.current.isLoading).toBe(true)

        // Wait for error state
        await waitFor(() => {
            expect(result.current.error).toBeDefined()
            expect(result.current.isLoading).toBe(false)
        })
    })

    it('should handle 500 server error', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos')
        global.fetch = vi.fn().mockResolvedValueOnce(
            new Response(JSON.stringify({ error: 'Internal Server Error' }), {
                status: 500,
            })
        )

        // Act
        const { result } = renderHook(() => useFetch('/todos'))

        // Assert
        await waitFor(() => {
            expect(result.current.error).toBeDefined()
            expect(result.current.data).toBeUndefined()
        })
    })

    it('should handle 400 bad request', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos')
        global.fetch = vi.fn().mockResolvedValueOnce(
            new Response(JSON.stringify({ error: 'Bad Request' }), {
                status: 400,
            })
        )

        // Act
        const { result } = renderHook(() => useFetch('/todos'))

        // Assert
        await waitFor(() => {
            expect(result.current.error).toBeDefined()
        })
    })

    it('should handle malformed JSON response', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos')
        global.fetch = vi.fn().mockResolvedValueOnce(
            new Response('invalid json', { status: 200 })
        )

        // Act
        const { result } = renderHook(() => useFetch('/todos'))

        // Assert
        await waitFor(() => {
            expect(result.current.error).toBeDefined()
        })
    })

    it('should handle 401 unauthorized', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos')
        global.fetch = vi.fn().mockResolvedValueOnce(
            new Response(JSON.stringify({ error: 'Unauthorized' }), {
                status: 401,
            })
        )

        // Act
        const { result } = renderHook(() => useFetch('/todos'))

        // Assert
        await waitFor(() => {
            expect(result.current.error).toBeDefined()
        })
    })

    it('should handle 403 forbidden', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos')
        global.fetch = vi.fn().mockResolvedValueOnce(
            new Response(JSON.stringify({ error: 'Forbidden' }), {
                status: 403,
            })
        )

        // Act
        const { result } = renderHook(() => useFetch('/todos'))

        // Assert
        await waitFor(() => {
            expect(result.current.error).toBeDefined()
        })
    })

    it('should successfully refetch after error', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos')
        let callCount = 0
        global.fetch = vi.fn().mockImplementation(() => {
            callCount++
            if (callCount === 1) {
                // First call fails
                return Promise.resolve(
                    new Response(JSON.stringify({ error: 'Error' }), { status: 500 })
                )
            }
            // Second call succeeds
            return Promise.resolve(
                new Response(JSON.stringify({ data: [] }), { status: 200 })
            )
        })

        // Act
        const { result } = renderHook(() => useFetch('/todos'))

        // Wait for initial error
        await waitFor(() => {
            expect(result.current.error).toBeDefined()
        })

        // Call refetch
        result.current.refetch()

        // Assert: Should retry successfully
        await waitFor(() => {
            expect(callCount).toBe(2)
        })
    })
})
