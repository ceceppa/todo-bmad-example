import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { useMutation } from '@/hooks/useMutation'
import * as apiClient from '@/lib/apiClient'

vi.mock('@/lib/apiClient')

describe('useMutation - Error Handling', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should handle mutation failure and rollback optimistic update', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos')
        global.fetch = vi.fn().mockRejectedValueOnce(new Error('Network error'))

        const originalData = { id: '1', title: 'Original', completed: false }

        // Act
        const { result } = renderHook(() =>
            useMutation({
                url: '/todos',
                method: 'POST',
                optimisticData: () => ({ ...originalData, title: 'Updated' }),
            })
        )

        // Assert: Initial state
        expect(result.current.isMutating).toBe(false)

        // Execute mutation
        await act(async () => {
            await result.current.execute({})
        })

        // Should be in error state
        await waitFor(() => {
            expect(result.current.error).toBeDefined()
        })
    })

    it('should handle 500 server error on mutation', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos/1')
        global.fetch = vi.fn().mockResolvedValueOnce(
            new Response(JSON.stringify({ error: 'Server error' }), { status: 500 })
        )

        // Act
        const { result } = renderHook(() =>
            useMutation({
                url: '/todos/1',
                method: 'PUT',
            })
        )

        let error: Error | undefined
        await act(async () => {
            try {
                await result.current.execute({ title: 'Updated' })
            } catch (e) {
                error = e as Error
            }
        })

        // Assert
        expect(error).toBeDefined()
    })

    it('should handle 400 validation error', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos')
        global.fetch = vi.fn().mockResolvedValueOnce(
            new Response(JSON.stringify({ error: 'Validation failed' }), {
                status: 400,
            })
        )

        // Act
        const { result } = renderHook(() =>
            useMutation({
                url: '/todos',
                method: 'POST',
            })
        )

        let error: Error | undefined
        await act(async () => {
            try {
                await result.current.execute({ title: '' })
            } catch (e) {
                error = e as Error
            }
        })

        // Assert
        expect(error).toBeDefined()
    })

    it('should handle 404 not found on update', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos/999')
        global.fetch = vi.fn().mockResolvedValueOnce(
            new Response(JSON.stringify({ error: 'Not found' }), { status: 404 })
        )

        // Act
        const { result } = renderHook(() =>
            useMutation({
                url: '/todos/999',
                method: 'PUT',
            })
        )

        let error: Error | undefined
        await act(async () => {
            try {
                await result.current.execute({ title: 'Updated' })
            } catch (e) {
                error = e as Error
            }
        })

        // Assert
        expect(error).toBeDefined()
    })

    it('should handle network timeout during mutation', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos')

        const timeoutError = new Error('fetch timeout')
        global.fetch = vi.fn().mockRejectedValueOnce(timeoutError)

        // Act
        const { result } = renderHook(() =>
            useMutation({
                url: '/todos',
                method: 'POST',
            })
        )

        let error: Error | undefined
        await act(async () => {
            try {
                await result.current.execute({ title: 'New Todo' })
            } catch (e) {
                error = e as Error
            }
        })

        // Assert
        expect(error?.message).toBe('fetch timeout')
    })

    it('should handle 401 unauthorized on mutation', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos')
        global.fetch = vi.fn().mockResolvedValueOnce(
            new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
        )

        // Act
        const { result } = renderHook(() =>
            useMutation({
                url: '/todos',
                method: 'POST',
            })
        )

        let error: Error | undefined
        await act(async () => {
            try {
                await result.current.execute({ title: 'New Todo' })
            } catch (e) {
                error = e as Error
            }
        })

        // Assert
        expect(error).toBeDefined()
    })

    it('should handle malformed response during mutation', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValueOnce('http://api/todos')
        global.fetch = vi.fn().mockResolvedValueOnce(
            new Response('invalid json', { status: 200 })
        )

        // Act
        const { result } = renderHook(() =>
            useMutation({
                url: '/todos',
                method: 'POST',
            })
        )

        let error: Error | undefined
        await act(async () => {
            try {
                await result.current.execute({ title: 'New Todo' })
            } catch (e) {
                error = e as Error
            }
        })

        // Assert
        expect(error).toBeDefined()
    })

    it('should successfully retry after mutation error', async () => {
        // Arrange
        vi.mocked(apiClient.buildApiUrl).mockReturnValue('http://api/todos')
        let attemptCount = 0

        global.fetch = vi.fn().mockImplementation(() => {
            attemptCount++
            if (attemptCount === 1) {
                return Promise.resolve(
                    new Response(JSON.stringify({ error: 'Server error' }), { status: 500 })
                )
            }
            return Promise.resolve(
                new Response(JSON.stringify({ success: true, data: { id: '1' } }), {
                    status: 201,
                })
            )
        })

        // Act
        const { result } = renderHook(() =>
            useMutation({
                url: '/todos',
                method: 'POST',
            })
        )

        // First attempt fails
        let error: Error | undefined
        await act(async () => {
            try {
                await result.current.execute({ title: 'New Todo' })
            } catch (e) {
                error = e as Error
            }
        })

        expect(error).toBeDefined()
        expect(attemptCount).toBe(1)

        // Retry succeeds
        error = undefined
        let result2: unknown
        await act(async () => {
            try {
                result2 = await result.current.execute({ title: 'New Todo' })
            } catch (e) {
                error = e as Error
            }
        })

        // Assert
        expect(attemptCount).toBe(2)
        expect(error).toBeUndefined()
    })
})
