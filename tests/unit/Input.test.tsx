import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { Input } from '@/components/ui/Input';

describe('Input', () => {
    it('renders with provided id and associates label correctly', () => {
        render(<Input id="task-title" label="Task title" />);

        const input = screen.getByRole('textbox', { name: 'Task title' });
        const label = screen.getByText('Task title');

        expect(input).toHaveAttribute('id', 'task-title');
        expect(label).toHaveAttribute('for', 'task-title');
        expect(input).not.toHaveAttribute('aria-describedby');
        expect(input).not.toHaveAttribute('aria-invalid');
    });

    it('links helper and error text via aria-describedby', () => {
        render(
            <Input
                id="task-input"
                label="Task"
                helperText="Use short, clear wording"
                helperTextProps={{ className: 'helper-custom' }}
                errorMessage="Task is required"
            />
        );

        const input = screen.getByRole('textbox', { name: 'Task' });
        const helper = screen.getByText('Use short, clear wording');
        const error = screen.getByText('Task is required');

        expect(helper).toHaveAttribute('id', 'task-input-help');
        expect(helper).toHaveClass('helper-custom');
        expect(error).toHaveAttribute('id', 'task-input-error');
        expect(error).toHaveAttribute('role', 'alert');
        expect(input).toHaveAttribute('aria-describedby', 'task-input-help task-input-error');
        expect(input).toHaveAttribute('aria-invalid', 'true');
        expect(input).toHaveClass('border-error-text');
    });

    it('forwards ref and composes custom classes', () => {
        const inputRef = createRef<HTMLInputElement>();

        render(
            <Input
                label="Summary"
                ref={inputRef}
                className="wrapper-class"
                inputClassName="input-class"
            />
        );

        const input = screen.getByRole('textbox', { name: 'Summary' });

        expect(inputRef.current).toBe(input);
        expect(input.parentElement).toHaveClass('wrapper-class');
        expect(input).toHaveClass('input-class');
    });
});