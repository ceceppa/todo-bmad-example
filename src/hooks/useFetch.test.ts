import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { useFetch } from './useFetch'

describe('useFetch', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const mockFetch = () => global.fetch as any

  describe('initialization', () => {
    it('initializes with idle state and no immediate fetch', () => {
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }),
      })

      const { result } = renderHook(() => useFetch<{ id: string }>())

      expect(result.current.data).toBeNull()
      expect(result.current.loading).toBe(false)
      expect(result.current.error).toBeNull()
      expect(mockFetch()).not.toHaveBeenCalled()
    })

    it('starts with loading state when immediate is true', async () => {
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }),
      })

      const { result } = renderHook(() =>
        useFetch<{ id: string }>({
          initialArgs: { path: '/test', method: 'GET' },
          immediate: true,
        })
      )

      expect(result.current.loading).toBe(true)

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
        expect(result.current.data).toEqual({ id: '1' })
      })
    })

    it('uses initialArgs for immediate fetch', async () => {
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => [{ id: '1' }, { id: '2' }],
      })

      const { result } = renderHook(() =>
        useFetch<Array<{ id: string }>>({
          initialArgs: { path: '/todos', method: 'GET' },
          immediate: true,
        })
      )

      await waitFor(() => {
        expect(result.current.data).toEqual([{ id: '1' }, { id: '2' }])
      })

      expect(mockFetch()).toHaveBeenCalledWith(
        expect.stringContaining('/todos'),
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Accept-Version': '1.x',
            'Content-Type': 'application/json',
          }),
        })
      )
    })

    it('does not fetch when immediate is false (default)', () => {
      const { result } = renderHook(() => useFetch<{ id: string }>())

      expect(mockFetch()).not.toHaveBeenCalled()
      expect(result.current.data).toBeNull()
    })
  })

  describe('refetch functionality', () => {
    it('fetches data with minimal path when refetch is called', async () => {
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }),
      })

      const { result } = renderHook(() => useFetch<{ id: string }>())

      result.current.refetch({ path: '/todos' })

      await waitFor(() => {
        expect(result.current.data).toEqual({ id: '1' })
      })

      expect(mockFetch()).toHaveBeenCalledWith(
        expect.stringContaining('/todos'),
        expect.any(Object)
      )
    })

    it('sets loading to true during fetch and false after', async () => {
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }),
      })

      const { result } = renderHook(() => useFetch<{ id: string }>())

      let refetchPromise: Promise<void>
      act(() => {
        refetchPromise = result.current.refetch({ path: '/todos' })
      })
      expect(result.current.loading).toBe(true)

      await refetchPromise

      await waitFor(() => {
        expect(result.current.loading).toBe(false)
      })
    })

    it('uses merged headers from config and predefined defaults', async () => {
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }),
      })

      const { result } = renderHook(() =>
        useFetch<{ id: string }>({
          predefinedHeaders: { 'Authorization': 'Bearer token' },
        })
      )

      result.current.refetch({ path: '/todos' })

      await waitFor(() => {
        expect(mockFetch()).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            headers: expect.objectContaining({
              'Accept-Version': '1.x',
              'Content-Type': 'application/json',
              'Authorization': 'Bearer token',
            }),
          })
        )
      })
    })

    it('uses POST method and body when provided', async () => {
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1', text: 'Buy milk' }),
      })

      const { result } = renderHook(() => useFetch<{ id: string; text: string }>())

      result.current.refetch({
        path: '/todos',
        method: 'POST',
        body: { text: 'Buy milk' },
      })

      await waitFor(() => {
        expect(mockFetch()).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            method: 'POST',
            body: JSON.stringify({ text: 'Buy milk' }),
          })
        )
      })
    })

    it('clears previous error on successful refetch', async () => {
      // First call fails
      mockFetch().mockRejectedValueOnce(new Error('Network error'))

      const { result } = renderHook(() => useFetch<{ id: string }>())

      result.current.refetch({ path: '/todos' })

      await waitFor(() => {
        expect(result.current.error).not.toBeNull()
      })

      // Second call succeeds
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }),
      })

      result.current.refetch({ path: '/todos' })

      await waitFor(() => {
        expect(result.current.error).toBeNull()
        expect(result.current.data).toEqual({ id: '1' })
      })
    })
  })

  describe('error handling', () => {
    it('captures error when fetch fails', async () => {
      mockFetch().mockRejectedValueOnce(new Error('Network error'))

      const { result } = renderHook(() => useFetch<{ id: string }>())

      result.current.refetch({ path: '/todos' })

      await waitFor(() => {
        expect(result.current.error).not.toBeNull()
        expect(result.current.error?.message).toBe('Network error')
        expect(result.current.data).toBeNull()
      })
    })

    it('captures error when response is not ok', async () => {
      mockFetch().mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      })

      const { result } = renderHook(() => useFetch<{ id: string }>())

      result.current.refetch({ path: '/todos' })

      await waitFor(() => {
        expect(result.current.error).not.toBeNull()
        expect(result.current.error?.message).toContain('404')
      })
    })

    it('handles non-Error objects thrown from fetch', async () => {
      mockFetch().mockRejectedValueOnce('string error')

      const { result } = renderHook(() => useFetch<{ id: string }>())

      result.current.refetch({ path: '/todos' })

      await waitFor(() => {
        expect(result.current.error).not.toBeNull()
        expect(result.current.error?.message).toBe('Unknown error')
      })
    })

    it('clears error when error is null in result', async () => {
      mockFetch().mockRejectedValueOnce(new Error('Failed'))

      const { result } = renderHook(() => useFetch<{ id: string }>())

      result.current.refetch({ path: '/todos' })

      await waitFor(() => {
        expect(result.current.error).not.toBeNull()
      })

      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }),
      })

      result.current.refetch({ path: '/todos' })

      await waitFor(() => {
        expect(result.current.error).toBeNull()
      })
    })
  })

  describe('request configuration merging', () => {
    it('merges initialArgs with refetch args, prioritizing refetch args', async () => {
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }),
      })

      const { result } = renderHook(() =>
        useFetch<{ id: string }>({
          initialArgs: { path: '/todos', method: 'GET' },
        })
      )

      result.current.refetch({ method: 'POST' })

      await waitFor(() => {
        expect(mockFetch()).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            method: 'POST',
          })
        )
      })
    })

    it('uses defaultMethod when method is not specified', async () => {
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }),
      })

      const { result } = renderHook(() =>
        useFetch<{ id: string }>({
          defaultMethod: 'POST',
        })
      )

      result.current.refetch({ path: '/todos' })

      await waitFor(() => {
        expect(mockFetch()).toHaveBeenCalledWith(
          expect.any(String),
          expect.objectContaining({
            method: 'POST',
          })
        )
      })
    })

    it('uses default path when initialArgs path and refetch path are not provided', async () => {
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }),
      })

      const { result } = renderHook(() => useFetch<{ id: string }>())

      result.current.refetch()

      await waitFor(() => {
        expect(mockFetch()).toHaveBeenCalledWith(
          expect.stringContaining('/'),
          expect.any(Object)
        )
      })
    })
  })

  describe('state transitions', () => {
    it('transitions from idle to loading to success', async () => {
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }),
      })

      const { result } = renderHook(() => useFetch<{ id: string }>())

      expect(result.current.loading).toBe(false) // idle

      act(() => {
        result.current.refetch({ path: '/todos' })
      })
      expect(result.current.loading).toBe(true) // loading

      await waitFor(() => {
        expect(result.current.loading).toBe(false) // success
        expect(result.current.data).toEqual({ id: '1' })
      })
    })

    it('transitions from idle to loading to error', async () => {
      mockFetch().mockRejectedValueOnce(new Error('Failed'))

      const { result } = renderHook(() => useFetch<{ id: string }>())

      expect(result.current.loading).toBe(false) // idle

      act(() => {
        result.current.refetch({ path: '/todos' })
      })
      expect(result.current.loading).toBe(true) // loading

      await waitFor(() => {
        expect(result.current.loading).toBe(false) // error
        expect(result.current.error).not.toBeNull()
      })
    })

    it('transitions from success to refetching to success', async () => {
      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '1' }),
      })

      const { result } = renderHook(() =>
        useFetch<{ id: string }>({
          initialArgs: { path: '/todos' },
          immediate: true,
        })
      )

      await waitFor(() => {
        expect(result.current.data).toEqual({ id: '1' })
      })

      mockFetch().mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: '2' }),
      })

      result.current.refetch()

      await waitFor(() => {
        expect(result.current.data).toEqual({ id: '2' })
      })
    })
  })
})
