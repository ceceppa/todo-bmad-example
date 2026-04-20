import { describe, it, expect, beforeEach } from 'vitest'
import { getApiErrorMessage } from '@/lib/apiClient'

describe('getApiErrorMessage - Error Extraction', () => {
    beforeEach(() => {
        // Clear any previous state
    })

    it('should extract error from standard error response object', () => {
        // Arrange
        const response = {
            error: 'Database connection failed',
            status: 500,
        }

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toBe('Database connection failed')
    })

    it('should extract error from nested error object', () => {
        // Arrange
        const response = {
            data: {
                error: 'Validation failed',
            },
        }

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toBe('Validation failed')
    })

    it('should handle error as string message', () => {
        // Arrange
        const response = {
            message: 'Something went wrong',
        }

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toBe('Something went wrong')
    })

    it('should handle error array format', () => {
        // Arrange
        const response = {
            errors: [
                { field: 'title', message: 'Title is required' },
                { field: 'description', message: 'Description too short' },
            ],
        }

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toContain('Title is required')
    })

    it('should return default message for empty object', () => {
        // Arrange
        const response = {}

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toBe('An error occurred')
    })

    it('should handle null response', () => {
        // Arrange
        const response = null

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toBe('An error occurred')
    })

    it('should handle undefined response', () => {
        // Arrange
        const response = undefined

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toBe('An error occurred')
    })

    it('should extract error from 400 validation response', () => {
        // Arrange
        const response = {
            statusCode: 400,
            error: 'Bad Request',
            message: 'Title cannot be empty',
        }

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toContain('Title cannot be empty')
    })

    it('should extract error from 401 unauthorized response', () => {
        // Arrange
        const response = {
            statusCode: 401,
            error: 'Unauthorized',
            message: 'Invalid credentials',
        }

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toContain('Invalid credentials')
    })

    it('should extract error from 403 forbidden response', () => {
        // Arrange
        const response = {
            statusCode: 403,
            error: 'Forbidden',
            message: 'You do not have permission',
        }

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toContain('You do not have permission')
    })

    it('should extract error from 404 not found response', () => {
        // Arrange
        const response = {
            statusCode: 404,
            error: 'Not Found',
            message: 'Resource not found',
        }

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toContain('Resource not found')
    })

    it('should extract error from 500 server error response', () => {
        // Arrange
        const response = {
            statusCode: 500,
            error: 'Internal Server Error',
            message: 'An unexpected error occurred',
        }

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toContain('An unexpected error occurred')
    })

    it('should handle response with only statusCode', () => {
        // Arrange
        const response = {
            statusCode: 500,
        }

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(message).toBe('An error occurred')
    })

    it('should handle deeply nested error', () => {
        // Arrange
        const response = {
            response: {
                data: {
                    errors: {
                        message: 'Deep error message',
                    },
                },
            },
        }

        // Act
        const message = getApiErrorMessage(response)

        // Assert
        expect(typeof message).toBe('string')
    })

    it('should handle error string directly', () => {
        // Arrange & Act
        const message = getApiErrorMessage('Direct error string')

        // Assert
        expect(message).toBe('Direct error string')
    })
})
