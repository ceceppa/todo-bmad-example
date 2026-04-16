import { describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';

vi.mock('next/font/google', () => ({
    Manrope: vi.fn(() => ({
        variable: '--font-manrope',
    })),
}));

import RootLayout, { metadata } from '@/app/layout';

describe('RootLayout', () => {
    it('exports expected page metadata', () => {
        expect(metadata.title).toBe('Tasks - todo-sdd-bmad');
        expect(metadata.description).toBe('A calm, spacious task management application');
    });

    it('returns html and body wrappers with expected classes', () => {
        const tree = RootLayout({ children: <div>Child</div> }) as ReactElement;

        expect(tree.type).toBe('html');
        expect(tree.props.lang).toBe('en');
        expect(tree.props.className).toContain('--font-manrope');
        expect(tree.props.className).toContain('h-full');

        const body = tree.props.children as ReactElement;
        expect(body.type).toBe('body');
        expect(body.props.className).toContain('min-h-full');
        expect(body.props.className).toContain('bg-canvas-bg');
    });
});
