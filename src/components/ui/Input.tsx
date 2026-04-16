import { forwardRef, useId, type HTMLAttributes, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  errorMessage?: string | null;
  helperText?: string;
  helperTextProps?: HTMLAttributes<HTMLParagraphElement>;
  inputClassName?: string;
}

const baseInputClasses =
  'w-full rounded-lg border border-subtle bg-canvas-bg px-4 py-3 text-calm-text placeholder-calm-text-secondary transition-colors transition-opacity focus:outline-none focus:ring-2 focus:ring-accent-primary disabled:cursor-not-allowed disabled:opacity-60';

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    errorMessage,
    helperText,
    helperTextProps,
    className,
    inputClassName,
    ...inputProps
  },
  ref
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = errorMessage ? `${inputId}-error` : undefined;
  const helperId = helperText ? `${inputId}-help` : undefined;
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        className="mb-2 block text-sm font-medium text-calm-text"
      >
        {label}
      </label>
      <input
        {...inputProps}
        ref={ref}
        id={inputId}
        aria-describedby={describedBy}
        aria-invalid={errorMessage ? true : undefined}
        className={[baseInputClasses, errorMessage ? 'border-error-text' : '', inputClassName]
          .filter(Boolean)
          .join(' ')}
      />
      {helperText ? (
        <p
          {...helperTextProps}
          id={helperId}
          className={[
            'mt-2 text-xs text-calm-text-secondary',
            helperTextProps?.className,
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {helperText}
        </p>
      ) : null}
      {errorMessage ? (
        <p id={errorId} className="mt-2 text-sm text-error-text" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
});