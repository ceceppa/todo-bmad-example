import { expect, test, type APIRequestContext, type Page } from '@playwright/test';

type Todo = {
    id: number;
    title: string;
    completed: boolean;
};

type TodosResponse = {
    data?: Todo[];
};

async function resetTodos(request: APIRequestContext) {
    const listResponse = await request.get('/api/todos');
    expect(listResponse.ok()).toBeTruthy();

    const payload = (await listResponse.json()) as TodosResponse;
    const todos = payload.data ?? [];

    for (const todo of todos) {
        const deleteResponse = await request.delete(`/api/todos/${todo.id}`);
        const status = deleteResponse.status();
        expect(status === 200 || status === 404).toBeTruthy();
    }
}

async function createTask(page: Page, title: string) {
    await recoverFromLoadError(page);

    const taskInput = page.getByRole('textbox', { name: 'Task', exact: true });
    await taskInput.fill(title);

    const addButton = page.getByRole('button', { name: 'Add', exact: true });
    await expect(addButton).toBeEnabled();
    await addButton.click();

    await expect(page.getByRole('listitem').filter({ hasText: title })).toBeVisible();
}

async function recoverFromLoadError(page: Page) {
    const errorHeading = page.getByRole('heading', { name: 'Could not load tasks' });
    const emptyHeading = page.getByRole('heading', { name: 'Your task list is empty' });
    const listItems = page.getByRole('listitem');

    for (let attempt = 0; attempt < 10; attempt += 1) {
        if (await emptyHeading.count() > 0 || await listItems.count() > 0) {
            return;
        }

        if (await errorHeading.count() === 0) {
            await page.waitForTimeout(300);
            return;
        }

        await page.getByRole('button', { name: 'Retry loading tasks' }).click();
        await page.waitForTimeout(600);
    }
}

test.beforeEach(async ({ request, page }) => {
    await resetTodos(request);
    await page.goto('/');
    await recoverFromLoadError(page);
});

test('shows empty state when there are no todos', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Your task list is empty' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add your first task' })).toBeVisible();
});

test('creates a todo and displays it in the list', async ({ page }) => {
    await createTask(page, 'E2E create flow task');

    const createdRow = page.getByRole('listitem').filter({ hasText: 'E2E create flow task' });
    await expect(createdRow).toContainText('Active');
});

test('completes a todo and shows completed state', async ({ page }) => {
    const title = 'E2E completion flow task';
    await createTask(page, title);

    await page.getByRole('button', { name: `Mark complete: ${title}` }).click();

    const completedRow = page.getByRole('listitem').filter({ hasText: title });
    await expect(completedRow).toContainText('Completed');
});

test('deletes a todo and removes it from list', async ({ page }) => {
    const title = 'E2E delete flow task';
    await createTask(page, title);

    await page.getByRole('button', { name: `Delete task: ${title}` }).click();

    await expect(page.getByRole('listitem').filter({ hasText: title })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Your task list is empty' })).toBeVisible();
});

test('handles load error and recovers through retry', async ({ page }) => {
    let hasFailedOnce = false;

    await page.route('**/api/todos', async (route) => {
        if (!hasFailedOnce) {
            hasFailedOnce = true;
            await route.abort('failed');
            return;
        }

        await route.continue();
    });

    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Could not load tasks' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry loading tasks' })).toBeVisible();

    await page.unroute('**/api/todos');
    await page.getByRole('button', { name: 'Retry loading tasks' }).click();

    await expect(page.getByRole('heading', { name: 'Your task list is empty' })).toBeVisible();
});

test('supports keyboard-first interaction and live status region visibility', async ({ page }) => {
    const title = 'E2E keyboard flow task';

    await page.getByRole('textbox', { name: 'Task', exact: true }).focus();
    await page.keyboard.type(title);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');

    const createdRow = page.getByRole('listitem').filter({ hasText: title });
    await expect(createdRow).toBeVisible();

    await expect(page.getByRole('status').first()).toBeAttached();
});
