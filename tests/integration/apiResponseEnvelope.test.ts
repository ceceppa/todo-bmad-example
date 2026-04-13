import { describe, test, expect } from 'vitest';
import { successResponse, errorResponse } from '@/lib/apiResponse';

/**
 * Integration tests for API response envelope
 */
describe('API Response Envelope', () => {
  describe('successResponse', () => {
    test('should wrap data in success envelope', () => {
      const testData = { id: 1, title: 'Test Todo' };
      const response = successResponse(testData);
      
      expect(response).toHaveProperty('data');
      expect(response.data).toEqual(testData);
    });

    test('should handle array data consistently', () => {
      const testData = [
        { id: 1, title: 'Todo 1' },
        { id: 2, title: 'Todo 2' },
      ];
      const response = successResponse(testData);
      
      expect(response.data).toEqual(testData);
      expect(Array.isArray(response.data)).toBe(true);
    });

    test('should handle empty array', () => {
      const testData: Array<Record<string, unknown>> = [];
      const response = successResponse(testData);
      
      expect(response.data).toEqual([]);
      expect(Array.isArray(response.data)).toBe(true);
    });
  });

  describe('errorResponse', () => {
    test('should wrap error with required fields', () => {
      const response = errorResponse('TEST_ERROR', 'Test error message');
      
      expect(response.error).toBeDefined();
      expect(response.error?.code).toBe('TEST_ERROR');
      expect(response.error?.message).toBe('Test error message');
    });

    test('should include optional details when provided', () => {
      const details = { field: 'title', reason: 'required' };
      const response = errorResponse('VALIDATION_ERROR', 'Invalid input', details);
      
      expect(response.error?.details).toEqual(details);
    });

    test('should maintain error structure consistency', () => {
      const response = errorResponse('FETCH_ERROR', 'Database error');
      
      expect(response).toHaveProperty('error');
      expect(response.error).toHaveProperty('code');
      expect(response.error).toHaveProperty('message');
    });
  });
});
