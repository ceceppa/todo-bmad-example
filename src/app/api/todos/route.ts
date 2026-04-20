import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import { todoRepository } from '@/lib/todoRepository';
import { successResponse, errorResponse } from '@/lib/apiResponse';
import { getErrorDetails, logError } from '@/lib/errorHandler';

/**
 * Create todo validation schema
 */
const createTodoSchema = z.object({
  title: z
    .string()
    .min(1, 'Task title cannot be empty')
    .max(200, 'Task title must be 200 characters or less')
    .transform((val) => val.trim())
    .refine((val) => val.length > 0, 'Task title cannot be empty or whitespace only'),
});

type CreateTodoRequest = z.infer<typeof createTodoSchema>;

/**
 * GET /api/todos - Retrieve all todo items
 * Returns standardized API response envelope with todo collection
 */
export async function GET() {
  try {
    const todos = await todoRepository.findAll();
    return NextResponse.json(successResponse(todos), { status: 200 });
  } catch (error) {
    logError('GET /api/todos', error);
    return NextResponse.json(
      errorResponse('FETCH_ERROR', 'Failed to fetch todos', getErrorDetails(error)),
      { status: 500 }
    );
  }
}

/**
 * POST /api/todos - Create a new todo
 * Accepts title in request body, validates, and persists
 * Returns standardized API response envelope with created todo
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body
    const validationResult = createTodoSchema.safeParse(body);

    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      return NextResponse.json(
        errorResponse('VALIDATION_ERROR', firstError.message, {
          field: firstError.path[0],
        }),
        { status: 400 }
      );
    }

    const { title } = validationResult.data as CreateTodoRequest;

    // Create the todo
    const newTodo = await todoRepository.create({ title });

    return NextResponse.json(successResponse(newTodo), { status: 201 });
  } catch (error) {
    logError('POST /api/todos', error);
    return NextResponse.json(
      errorResponse('CREATE_ERROR', 'Failed to create task', getErrorDetails(error)),
      { status: 500 }
    );
  }
}
