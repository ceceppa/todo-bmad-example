import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Todo } from '@prisma/client';
import { useSWRConfig } from 'swr';
import { useMutation } from '@/hooks/useMutation';
import { TaskCaptureInput } from '@/features/todos/TaskCaptureInput';
import { ApiResponse } from '@/lib/apiResponse';

vi.mock('swr', () => ({
    useSWRConfig: vi.fn(),
}));

vi.mock('@/hooks/useMutation', () => ({
    useMutation: vi.fn(),
}));

type MutationState<ReturnType, BodyType> = {
    data: ReturnType | null;
    loading: boolean;
    error: Error | null;
    execute: Mock<(body?: BodyType) => Promise<ReturnType>>;
};

const mutateMock = vi.fn();
const createExecuteMock = vi.fn();

const createMutationState: MutationState<
    ApiResponse<Todo>,
    { title: string }
> = {
    data: null,
    loading: false,
    error: null,
    execute: createExecuteMock,
};

function mockTodoListResponse(todos: Todo[]): ApiResponse<Todo[]> {
    return { data: todos };
}

function setupMutationMocks() {
    (useSWRConfig as Mock).mockReturnValue({ mutate: mutateMock });
    (useMutation as Mock).mockReturnValue(createMutationState);
}

const newServerTodo: Todo = {
    id: 42,
    title: 'New task from server',
    completed: false,
    createdAt: new Date('2026-04-15T10:00:00.000Z'),
    updatedAt: new Date('2026-04-15T10:00:00.000Z'),
};

describe('TaskCaptureInput', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        createMutationState.loading = false;
        createMutationState.error = null;
        createMutationState.data = null;
        setupMutationMocks();
    });

    it('renders input field and submit button', () => {
        render(<TaskCaptureInput />);

        const input = screen.getByRole('textbox', { name: 'Task' });
        expect(input).toBeInTheDocument();
        expect(input).toHaveAttribute('placeholder', 'Add a new task...');
        expect(input).toHaveAttribute('maxLength', '200');

        const button = screen.getByRole('button', { name: 'Add' });
        expect(button).toBeInTheDocument();
        expect(button).toHaveAttribute('type', 'submit');
    });

    it('shows character count below input', () => {
        render(<TaskCaptureInput />);

        expect(screen.getByText('Characters: 0/200')).toBeInTheDocument();

        const input = screen.getByRole('textbox');
        fireEvent.change(input, { target: { value: 'Hello' } });

        expect(screen.getByText('Characters: 5/200')).toBeInTheDocument();
    });

    it('disables submit button when input is empty or whitespace only', () => {
        render(<TaskCaptureInput />);

        const button = screen.getByRole('button', { name: 'Add' });
        expect(button).toBeDisabled();

        const input = screen.getByRole('textbox');
        fireEvent.change(input, { target: { value: '   ' } });

        expect(button).toBeDisabled();

        fireEvent.change(input, { target: { value: 'Valid task' } });
        expect(button).not.toBeDisabled();
    });

    it('shows validation error for empty title', async () => {
        render(<TaskCaptureInput />);

        const input = screen.getByRole('textbox');
        fireEvent.change(input, { target: { value: 'Test task' } });

        const form = screen.getByRole('button', { name: 'Add' }).closest('form')!;
        fireEvent.submit(form);

        // Clear to trigger validation
        fireEvent.change(input, { target: { value: '' } });
        fireEvent.submit(form);

        await waitFor(() => {
            expect(screen.getByText('Task title cannot be empty')).toBeInTheDocument();
        });
    });

    it('shows validation error for title exceeding 200 characters', async () => {
        render(<TaskCaptureInput />);

        const input = screen.getByRole('textbox');
        const longText = 'a'.repeat(201);
        fireEvent.change(input, { target: { value: longText } });

        const form = screen.getByRole('button', { name: 'Add' }).closest('form')!;
        fireEvent.submit(form);

        await waitFor(() => {
            expect(
                screen.getByText('Task title must be 200 characters or less')
            ).toBeInTheDocument();
        });
    });

    it('optimistically adds new todo to cache before server response', async () => {
        createExecuteMock.mockResolvedValue({ data: newServerTodo });
        mutateMock.mockImplementation(async (key, updater, options) => {
            expect(key).toBe('/api/todos');
            const currentResponse = mockTodoListResponse([]);
            const optimisticResponse = options.optimisticData(currentResponse);

            expect(optimisticResponse.data).toHaveLength(1);
            expect(optimisticResponse.data[0].id).toBe(-1); // Temporary ID
            expect(optimisticResponse.data[0].title).toBe('New task from server');
            expect(optimisticResponse.data[0].completed).toBe(false);

            expect(options.rollbackOnError).toBe(true);
            expect(options.revalidate).toBe(false);

            return updater(currentResponse);
        });

        render(<TaskCaptureInput />);

        const input = screen.getByRole('textbox');
        fireEvent.change(input, { target: { value: 'New task from server' } });

        const form = screen.getByRole('button', { name: 'Add' }).closest('form')!;
        fireEvent.submit(form);

        await waitFor(() => {
            expect(createExecuteMock).toHaveBeenCalledWith({
                title: 'New task from server',
            });
            expect(mutateMock).toHaveBeenCalledTimes(1);
        });
    });

    it('replaces optimistic todo with server ID after successful creation', async () => {
        createExecuteMock.mockResolvedValue({ data: newServerTodo });
        mutateMock.mockImplementation(async (key, updater) => {
            const currentResponse = mockTodoListResponse([]);
            const result = await updater(currentResponse);

            // Verify the optimistic todo was replaced with server todo
            expect(result.data).toHaveLength(1);
            expect(result.data[0].id).toBe(42); // Server ID
            expect(result.data[0].title).toBe('New task from server');

            return result;
        });

        render(<TaskCaptureInput />);

        const input = screen.getByRole('textbox');
        fireEvent.change(input, { target: { value: 'New task from server' } });

        const form = screen.getByRole('button', { name: 'Add' }).closest('form')!;
        fireEvent.submit(form);

        await waitFor(() => {
            expect(input).toHaveValue(''); // Input cleared on success
        });

        expect(screen.getByText('Added task: New task from server.')).toBeInTheDocument();
    });

    it('clears input and error on successful creation', async () => {
        createExecuteMock.mockResolvedValue({ data: newServerTodo });
        mutateMock.mockImplementation(async (_key, updater) =>
            updater(mockTodoListResponse([]))
        );

        render(<TaskCaptureInput />);

        const input = screen.getByRole('textbox');
        fireEvent.change(input, { target: { value: 'New task' } });

        const form = screen.getByRole('button', { name: 'Add' }).closest('form')!;
        fireEvent.submit(form);

        await waitFor(() => {
            expect(input).toHaveValue('');
            expect(screen.getByText('Characters: 0/200')).toBeInTheDocument();
        });
    });

    it('shows error and keeps input on creation failure', async () => {
        createExecuteMock.mockRejectedValue(
            new Error('Server error occurred')
        );
        mutateMock.mockImplementation(async (_key, updater) => updater(mockTodoListResponse([])));

        render(<TaskCaptureInput />);

        const input = screen.getByRole('textbox');
        fireEvent.change(input, { target: { value: 'Failing task' } });

        const form = screen.getByRole('button', { name: 'Add' }).closest('form')!;
        fireEvent.submit(form);

        await waitFor(() => {
            expect(screen.getByText('Server error occurred')).toBeInTheDocument();
        });

        // Input should remain for user correction
        expect(input).toHaveValue('Failing task');
    });

    it('shows API envelope error message when create returns an error response', async () => {
        createExecuteMock.mockResolvedValue({
            error: {
                code: 'CREATE_ERROR',
                message: 'Task could not be created',
            },
        });
        mutateMock.mockImplementation(async (_key, updater) => updater(mockTodoListResponse([])));

        render(<TaskCaptureInput />);

        const input = screen.getByRole('textbox');
        fireEvent.change(input, { target: { value: 'Problematic task' } });

        const form = screen.getByRole('button', { name: 'Add' }).closest('form')!;
        fireEvent.submit(form);

        await waitFor(() => {
            expect(screen.getByText('Task could not be created')).toBeInTheDocument();
        });

        expect(input).toHaveValue('Problematic task');
    });

    it('falls back to network error message when a non-Error is thrown', async () => {
        mutateMock.mockRejectedValueOnce('timeout');

        render(<TaskCaptureInput />);

        const input = screen.getByRole('textbox');
        fireEvent.change(input, { target: { value: 'Task with network issue' } });

        const form = screen.getByRole('button', { name: 'Add' }).closest('form')!;
        fireEvent.submit(form);

        await waitFor(() => {
            expect(screen.getByText('Network error occurred')).toBeInTheDocument();
        });

        expect(input).toHaveValue('Task with network issue');
    });

    it('shows loading state during creation', () => {
        // Set up mutation state to simulate loading
        createMutationState.loading = true;
        (useMutation as Mock).mockReturnValue(createMutationState);

        render(<TaskCaptureInput />);

        // When loading, button should be disabled and show loading label
        const button = screen.getByRole('button', { name: /Adding/i });
        expect(button).toBeDisabled();

        // Input should also be disabled during loading
        const input = screen.getByRole('textbox');
        expect(input).toBeDisabled();
        expect(screen.getByText('Adding task...')).toBeInTheDocument();

        // Reset for other tests
        createMutationState.loading = false;
        (useMutation as Mock).mockReturnValue(createMutationState);
    });

    it('clears errors when user starts typing', async () => {
        render(<TaskCaptureInput />);

        const input = screen.getByRole('textbox');
        const form = screen.getByRole('button', { name: 'Add' }).closest('form')!;

        // Trigger validation error
        fireEvent.submit(form);

        await waitFor(() => {
            expect(
                screen.getByText('Task title cannot be empty')
            ).toBeInTheDocument();
        });

        // Start typing - error should clear
        fireEvent.change(input, { target: { value: 'N' } });

        expect(
            screen.queryByText('Task title cannot be empty')
        ).not.toBeInTheDocument();
    });

    it('trims whitespace from title before sending', async () => {
        createExecuteMock.mockResolvedValue({ data: newServerTodo });
        mutateMock.mockImplementation(async (_key, updater) =>
            updater(mockTodoListResponse([]))
        );

        render(<TaskCaptureInput />);

        const input = screen.getByRole('textbox');
        fireEvent.change(input, { target: { value: '  task with spaces  ' } });

        const form = screen.getByRole('button', { name: 'Add' }).closest('form')!;
        fireEvent.submit(form);

        await waitFor(() => {
            expect(createExecuteMock).toHaveBeenCalledWith({
                title: 'task with spaces', // Trimmed
            });
        });
    });

    it('restores focus to input after successful creation', async () => {
        createExecuteMock.mockResolvedValue({ data: newServerTodo });
        mutateMock.mockImplementation(async (_key, updater) =>
            updater(mockTodoListResponse([]))
        );

        render(<TaskCaptureInput />);

        const input = screen.getByRole('textbox') as HTMLInputElement;
        fireEvent.change(input, { target: { value: 'New task' } });

        const form = screen.getByRole('button', { name: 'Add' }).closest('form')!;
        fireEvent.submit(form);

        await waitFor(() => {
            expect(input).toHaveFocus();
        });
    });
});
