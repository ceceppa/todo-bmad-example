import { afterEach, describe, expect, it } from 'vitest';
import { prisma } from '@/lib/prisma';
import { GET, POST } from '@/app/api/todos/route';
import { DELETE, PUT } from '@/app/api/todos/[id]/route';

const createdIds = new Set<number>();

async function cleanCreatedTodos() {
    const ids = Array.from(createdIds);
    if (ids.length === 0) {
        return;
    }

    await prisma.todo.deleteMany({
        where: {
            id: {
                in: ids,
            },
        },
    });
    createdIds.clear();
}

async function parseResponse(response: Response) {
    return response.json() as Promise<Record<string, unknown>>;
}

describe('core todo API workflow integration', () => {
    afterEach(async () => {
        await cleanCreatedTodos();
    });

    it('supports create -> list -> complete -> delete flow with consistent state', async () => {
        const createRequest = new Request('http://localhost/api/todos', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ title: 'Integration flow item' }),
        });

        const createResponse = await POST(createRequest as never);
        const createPayload = (await parseResponse(createResponse)) as {
            data: { id: number; title: string; completed: boolean };
        };

        expect(createResponse.status).toBe(201);
        expect(createPayload.data.title).toBe('Integration flow item');
        expect(createPayload.data.completed).toBe(false);

        const createdId = createPayload.data.id;
        createdIds.add(createdId);

        const listAfterCreateResponse = await GET();
        const listAfterCreatePayload = (await parseResponse(listAfterCreateResponse)) as {
            data: Array<{ id: number; completed: boolean }>;
        };

        expect(listAfterCreateResponse.status).toBe(200);
        expect(listAfterCreatePayload.data.some((todo) => todo.id === createdId)).toBe(true);

        const completeRequest = new Request(`http://localhost/api/todos/${createdId}`, {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ completed: true }),
        });

        const completeResponse = await PUT(completeRequest as never, {
            params: Promise.resolve({ id: String(createdId) }),
        });
        const completePayload = (await parseResponse(completeResponse)) as {
            data: { id: number; completed: boolean };
        };

        expect(completeResponse.status).toBe(200);
        expect(completePayload.data.id).toBe(createdId);
        expect(completePayload.data.completed).toBe(true);

        const listAfterCompleteResponse = await GET();
        const listAfterCompletePayload = (await parseResponse(listAfterCompleteResponse)) as {
            data: Array<{ id: number; completed: boolean }>;
        };

        const completedItem = listAfterCompletePayload.data.find((todo) => todo.id === createdId);
        expect(completedItem?.completed).toBe(true);

        const deleteRequest = new Request(`http://localhost/api/todos/${createdId}`, {
            method: 'DELETE',
        });
        const deleteResponse = await DELETE(deleteRequest as never, {
            params: Promise.resolve({ id: String(createdId) }),
        });
        const deletePayload = (await parseResponse(deleteResponse)) as {
            data: { success: boolean; id: number };
        };

        expect(deleteResponse.status).toBe(200);
        expect(deletePayload.data.success).toBe(true);
        expect(deletePayload.data.id).toBe(createdId);
        createdIds.delete(createdId);

        const listAfterDeleteResponse = await GET();
        const listAfterDeletePayload = (await parseResponse(listAfterDeleteResponse)) as {
            data: Array<{ id: number }>;
        };

        expect(listAfterDeletePayload.data.some((todo) => todo.id === createdId)).toBe(false);
    });

    it('returns standardized error envelope for validation and not-found paths', async () => {
        const invalidCreateRequest = new Request('http://localhost/api/todos', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ title: '   ' }),
        });

        const invalidCreateResponse = await POST(invalidCreateRequest as never);
        const invalidCreatePayload = (await parseResponse(invalidCreateResponse)) as {
            error: { code: string; message: string };
        };

        expect(invalidCreateResponse.status).toBe(400);
        expect(invalidCreatePayload.error.code).toBe('VALIDATION_ERROR');
        expect(invalidCreatePayload.error.message.length).toBeGreaterThan(0);

        const missingPutRequest = new Request('http://localhost/api/todos/999999', {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ completed: true }),
        });

        const missingPutResponse = await PUT(missingPutRequest as never, {
            params: Promise.resolve({ id: '999999' }),
        });
        const missingPutPayload = (await parseResponse(missingPutResponse)) as {
            error: { code: string };
        };

        expect(missingPutResponse.status).toBe(404);
        expect(missingPutPayload.error.code).toBe('NOT_FOUND');

        const missingDeleteRequest = new Request('http://localhost/api/todos/999999', {
            method: 'DELETE',
        });

        const missingDeleteResponse = await DELETE(missingDeleteRequest as never, {
            params: Promise.resolve({ id: '999999' }),
        });
        const missingDeletePayload = (await parseResponse(missingDeleteResponse)) as {
            error: { code: string };
        };

        expect(missingDeleteResponse.status).toBe(404);
        expect(missingDeletePayload.error.code).toBe('NOT_FOUND');
    });
});
