import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import { todoRepository } from '@/lib/todoRepository';
import { successResponse, errorResponse } from '@/lib/apiResponse';

/**
 * Update todo validation schema
 * Used for PUT requests to mark task as complete or incomplete
 */
const updateTodoSchema = z.object({
  completed: z.boolean().describe('Whether the task is marked complete'),
});

type UpdateTodoRequest = z.infer<typeof updateTodoSchema>;

/**
 * PUT /api/todos/[id] - Update a todo's completion state
 * Accepts completed boolean in request body, validates, and persists
 * Returns standardized API response envelope with updated todo
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const todoId = parseInt(id, 10);

    // Validate ID format
    if (isNaN(todoId)) {
      return NextResponse.json(
        errorResponse('INVALID_ID', 'Todo ID must be a valid number'),
        { status: 400 }
      );
    }

    // Check if todo exists
    const existingTodo = await todoRepository.findById(todoId);
    if (!existingTodo) {
      return NextResponse.json(
        errorResponse('NOT_FOUND', 'Todo not found'),
        { status: 404 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validationResult = updateTodoSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json(
        errorResponse('VALIDATION_ERROR', firstError.message, {
          field: firstError.path[0],
        }),
        { status: 400 }
      );
    }

    const { completed } = validationResult.data as UpdateTodoRequest;

    // Update the todo
    const updatedTodo = await todoRepository.update(todoId, { completed });

    return NextResponse.json(successResponse(updatedTodo), { status: 200 });
  } catch (error) {
    console.error('Error updating todo:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to update todo';
    return NextResponse.json(
      errorResponse('UPDATE_ERROR', 'Failed to update task', {
        cause: errorMessage,
      }),
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/todos/[id] - Delete a todo by ID
 * Permanently removes the todo from persistence
 * Returns standardized API response envelope with deleted todo ID
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const todoId = parseInt(id, 10);

    // Validate ID format
    if (isNaN(todoId)) {
      return NextResponse.json(
        errorResponse('INVALID_ID', 'Todo ID must be a valid number'),
        { status: 400 }
      );
    }

    // Check if todo exists
    const existingTodo = await todoRepository.findById(todoId);
    if (!existingTodo) {
      return NextResponse.json(
        errorResponse('NOT_FOUND', 'Todo not found'),
        { status: 404 }
      );
    }

    // Delete the todo
    const deletedTodo = await todoRepository.deleteTodo(todoId);

    return NextResponse.json(
      successResponse({ success: true, id: deletedTodo.id }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting todo:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to delete todo';
    return NextResponse.json(
      errorResponse('DELETE_ERROR', 'Failed to delete task', {
        cause: errorMessage,
      }),
      { status: 500 }
    );
  }
}
