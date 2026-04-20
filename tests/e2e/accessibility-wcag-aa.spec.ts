import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function runWcagAaScan(page: Page) {
    return new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
}

test.describe('WCAG AA accessibility', () => {
    test('home page passes wcag a/aa checks in empty state', async ({ page }) => {
        await page.goto('/');
        await expect(page.getByRole('textbox', { name: 'Task', exact: true })).toBeVisible();

        const { violations } = await runWcagAaScan(page);
        const details = violations
            .map((violation) => `${violation.id} (${violation.impact ?? 'unknown'}): ${violation.nodes.length} node(s)`)
            .join('\n');

        expect(violations, details).toEqual([]);
    });

    test('home page passes wcag a/aa checks with an active todo', async ({ page }) => {
        await page.goto('/');

        const taskInput = page.getByRole('textbox', { name: 'Task', exact: true });
        await taskInput.fill('Accessibility smoke task');

        await page.getByRole('button', { name: 'Add', exact: true }).click();
        await expect(page.getByRole('listitem').filter({ hasText: 'Accessibility smoke task' })).toBeVisible();

        const { violations } = await runWcagAaScan(page);
        const details = violations
            .map((violation) => `${violation.id} (${violation.impact ?? 'unknown'}): ${violation.nodes.length} node(s)`)
            .join('\n');

        expect(violations, details).toEqual([]);
    });
});
