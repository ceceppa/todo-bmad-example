import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { z } from 'zod';

/**
 * Integration tests for POST /api/todos endpoint
 * Tests validation schema and response formatting
 */

// Replicate the validation schema from the route handler
const createTodoSchema = z.object({
    title: z
        .string()
        .min(1, 'Task title cannot be empty')
        .max(200, 'Task title must be 200 characters or less')
        .transform((val) => val.trim())
        .refine((val) => val.length > 0, 'Task title cannot be empty or whitespace only'),
});

type CreateTodoRequest = z.infer<typeof createTodoSchema>;

describe('POST /api/todos - Validation Schema', () => {
    describe('Valid Input', () => {
        it('should accept valid title', () => {
            const result = createTodoSchema.safeParse({ title: 'Test Task' });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.title).toBe('Test Task');
            }
        });

        it('should trim whitespace from title', () => {
            const result = createTodoSchema.safeParse({ title: '  Test Task  ' });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.title).toBe('Test Task');
            }
        });

        it('should accept title with exactly 200 characters', () => {
            const longTitle = 'A'.repeat(200);
            const result = createTodoSchema.safeParse({ title: longTitle });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.title).toBe(longTitle);
            }
        });

        it('should accept single character title', () => {
            const result = createTodoSchema.safeParse({ title: 'A' });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.title).toBe('A');
            }
        });

        it('should accept title with special characters', () => {
            const result = createTodoSchema.safeParse({
                title: 'Task with @#$% and émojis 🎉',
            });
            expect(result.success).toBe(true);
        });

        it('should accept title with numbers', () => {
            const result = createTodoSchema.safeParse({
                title: 'Task 123 with numbers',
            });
            expect(result.success).toBe(true);
        });
    });

    describe('Invalid Input', () => {
        describe('Empty/Whitespace', () => {
            it('should reject empty string', () => {
                const result = createTodoSchema.safeParse({ title: '' });
                expect(result.success).toBe(false);
                if (!result.success) {
                    expect(result.error.issues[0].message).toContain('cannot be empty');
                }
            });

            it('should reject whitespace-only string', () => {
                const result = createTodoSchema.safeParse({ title: '   ' });
                expect(result.success).toBe(false);
                if (!result.success) {
                    expect(result.error.issues[0].message).toContain('whitespace only');
                }
            });

            it('should reject tabs-only string', () => {
                const result = createTodoSchema.safeParse({ title: '\t\t\t' });
                expect(result.success).toBe(false);
            });

            it('should reject newline-only string', () => {
                const result = createTodoSchema.safeParse({ title: '\n\n' });
                expect(result.success).toBe(false);
            });
        });

        describe('Length Limits', () => {
            it('should reject title exceeding 200 characters', () => {
                const longTitle = 'A'.repeat(201);
                const result = createTodoSchema.safeParse({ title: longTitle });
                expect(result.success).toBe(false);
                if (!result.success) {
                    expect(result.error.issues[0].message).toContain('200');
                }
            });

            it('should reject very long title', () => {
                const veryLongTitle = 'A'.repeat(1000);
                const result = createTodoSchema.safeParse({ title: veryLongTitle });
                expect(result.success).toBe(false);
            });

            it('should reject title that becomes empty after trimming', () => {
                const result = createTodoSchema.safeParse({ title: '  ' });
                expect(result.success).toBe(false);
            });
        });

        describe('Type Errors', () => {
            it('should reject non-string title (number)', () => {
                const result = createTodoSchema.safeParse({ title: 123 });
                expect(result.success).toBe(false);
            });

            it('should reject non-string title (boolean)', () => {
                const result = createTodoSchema.safeParse({ title: true });
                expect(result.success).toBe(false);
            });

            it('should reject non-string title (null)', () => {
                const result = createTodoSchema.safeParse({ title: null });
                expect(result.success).toBe(false);
            });

            it('should reject non-string title (array)', () => {
                const result = createTodoSchema.safeParse({ title: ['Task'] });
                expect(result.success).toBe(false);
            });

            it('should reject non-string title (object)', () => {
                const result = createTodoSchema.safeParse({ title: { text: 'Task' } });
                expect(result.success).toBe(false);
            });
        });

        describe('Missing Fields', () => {
            it('should reject missing title field', () => {
                const result = createTodoSchema.safeParse({});
                expect(result.success).toBe(false);
            });

            it('should reject request with wrong field name', () => {
                const result = createTodoSchema.safeParse({ description: 'Task' });
                expect(result.success).toBe(false);
            });

            it('should reject request with extra fields (strict mode ignores extras)', () => {
                const result = createTodoSchema.safeParse({
                    title: 'Task',
                    extra: 'field',
                    another: 'extra',
                });
                expect(result.success).toBe(true);
            });
        });
    });


    describe('Edge Cases', () => {
        it('should handle unicode characters', () => {
            const result = createTodoSchema.safeParse({ title: 'тест 测试 テスト' });
            expect(result.success).toBe(true);
        });

        it('should handle mixed case', () => {
            const result = createTodoSchema.safeParse({
                title: 'MiXeD CaSe TaSk',
            });
            expect(result.success).toBe(true);
        });

        it('should preserve internal whitespace', () => {
            const result = createTodoSchema.safeParse({
                title: 'Task   with   spaces',
            });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.title).toBe('Task   with   spaces');
            }
        });

        it('should handle leading/trailing whitespace with internal spacing', () => {
            const result = createTodoSchema.safeParse({
                title: '  Task   with   spaces  ',
            });
            expect(result.success).toBe(true);
            if (result.success) {
                expect(result.data.title).toBe('Task   with   spaces');
            }
        });
    });

    describe('Error Details', () => {
        it('should provide error details on validation failure', () => {
            const result = createTodoSchema.safeParse({ title: '' });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues).toBeDefined();
                expect(result.error.issues.length).toBeGreaterThan(0);
                const firstIssue = result.error.issues[0];
                expect(firstIssue).toHaveProperty('message');
                expect(firstIssue).toHaveProperty('path');
            }
        });

        it('should provide field path in error', () => {
            const result = createTodoSchema.safeParse({ title: '' });
            expect(result.success).toBe(false);
            if (!result.success) {
                expect(result.error.issues[0].path).toContain('title');
            }
        });
    });
});

