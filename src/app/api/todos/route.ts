import { NextResponse } from 'next/server';
import { todoRepository } from '@/lib/todoRepository';
import { successResponse, errorResponse } from '@/lib/apiResponse';

/**
 * GET /api/todos - Retrieve all todo items
 * Returns standardized API response envelope with todo collection
 */
export async function GET() {
  try {
    const todos = await todoRepository.findAll();
    return NextResponse.json(successResponse(todos), { status: 200 });
  } catch (error) {
    console.error('Error fetching todos:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to fetch todos';
    return NextResponse.json(
      errorResponse('FETCH_ERROR', 'Failed to fetch todos', {
        cause: errorMessage,
      }),
      { status: 500 }
    );
  }
}
