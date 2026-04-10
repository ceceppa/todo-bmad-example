import { test, expect, describe } from 'vitest';
import { successResponse, errorResponse } from '@/lib/apiResponse';

describe('API Response Envelope', () => {
  test('successResponse creates correct data structure', () => {
    const result = successResponse({ id: 1, title: 'Test' });
    expect(result).toHaveProperty('data');
    expect(result.data).toEqual({ id: 1, title: 'Test' });
  });

  test('errorResponse creates correct error structure', () => {
    const result = errorResponse('INVALID_INPUT', 'Title is required');
    expect(result).toHaveProperty('error');
    expect(result.error?.code).toBe('INVALID_INPUT');
    expect(result.error?.message).toBe('Title is required');
  });

  test('errorResponse can include optional details', () => {
    const details = { field: 'title', constraint: 'minLength' };
    const result = errorResponse('VALIDATION_FAILED', 'Invalid input', details);
    expect(result.error?.details).toEqual(details);
  });
});
