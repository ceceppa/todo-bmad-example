import { describe, it, expect, beforeEach, vi } from 'vitest'
import { POST, GET } from '@/app/api/todos/route'
import { todoRepository } from '@/lib/todoRepository'
import * as apiResponse from '@/lib/apiResponse'

// Mock dependencies
vi.mock('@/lib/todoRepository')
vi.mock('@/lib/apiResponse', { spy: true })

describe('GET /todos - Error Handling', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should handle database error and return 500', async () => {
        // Arrange: Mock database error
        const dbError = new Error('Database connection failed')
        vi.mocked(todoRepository.findAll).mockRejectedValueOnce(dbError)

        // Act: Call GET handler
        const request = new Request('http://localhost:3000/api/todos', { method: 'GET' })
        const response = await GET()

        // Assert: Should return error response
        expect(response.status).toBe(500)
        const data = await response.json()
        expect(data.success).toBe(false)
        expect(data.error).toBeDefined()
    })

    it('should handle missing todos gracefully', async () => {
        // Arrange: Mock empty result
        vi.mocked(todoRepository.findAll).mockResolvedValueOnce([])

        // Act
        const request = new Request('http://localhost:3000/api/todos', { method: 'GET' })
        const response = await GET()

        // Assert
        expect(response.status).toBe(200)
        const data = await response.json()
        expect(data.success).toBe(true)
        expect(Array.isArray(data.data)).toBe(true)
        expect(data.data.length).toBe(0)
    })
})

describe('POST /todos - Error Handling', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should return 400 for missing title in request body', async () => {
        // Arrange: Invalid request (missing title)
        const invalidBody = JSON.stringify({}) // No title field
        const request = new Request('http://localhost:3000/api/todos', {
            method: 'POST',
            body: invalidBody,
            headers: { 'Content-Type': 'application/json' },
        })

        // Act
        const response = await POST(request)

        // Assert
        expect(response.status).toBe(400)
        const data = await response.json()
        expect(data.success).toBe(false)
    })

    it('should return 400 for empty title', async () => {
        // Arrange
        const request = new Request('http://localhost:3000/api/todos', {
            method: 'POST',
            body: JSON.stringify({ title: '' }),
            headers: { 'Content-Type': 'application/json' },
        })

        // Act
        const response = await POST(request)

        // Assert
        expect(response.status).toBe(400)
    })

    it('should handle database error during create', async () => {
        // Arrange
        vi.mocked(todoRepository.create).mockRejectedValueOnce(
            new Error('Database error')
        )
        const request = new Request('http://localhost:3000/api/todos', {
            method: 'POST',
            body: JSON.stringify({ title: 'Test Todo' }),
            headers: { 'Content-Type': 'application/json' },
        })

        // Act
        const response = await POST(request)

        // Assert
        expect(response.status).toBe(500)
        const data = await response.json()
        expect(data.success).toBe(false)
    })

    it('should return 201 for successful creation', async () => {
        // Arrange
        const createdAt = new Date()
        const newTodo = { id: '1', title: 'Test', completed: false, createdAt }
        vi.mocked(todoRepository.create).mockResolvedValueOnce(newTodo)

        const request = new Request('http://localhost:3000/api/todos', {
            method: 'POST',
            body: JSON.stringify({ title: 'Test Todo' }),
            headers: { 'Content-Type': 'application/json' },
        })

        // Act
        const response = await POST(request)

        // Assert
        expect(response.status).toBe(201)
        const data = await response.json()
        expect(data.success).toBe(true)
        expect(data.data).toEqual({
            ...newTodo,
            createdAt: createdAt.toISOString(),
        })
    })
})
