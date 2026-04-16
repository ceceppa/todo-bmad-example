import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
  isLoading?: boolean;
  loadingLabel?: string;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-accent-primary text-white hover:bg-accent-primary-hover focus-visible:ring-accent-primary',
  secondary:
    'bg-surface text-calm-text border-2 border-accent-primary hover:bg-surface-alt focus-visible:ring-accent-primary',
  tertiary:
    'bg-transparent text-calm-text hover:bg-surface-alt focus-visible:ring-accent-primary',
  destructive:
    'bg-error-text text-white hover:opacity-90 focus-visible:ring-error-text',
};

const baseButtonClasses =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-6 py-3 font-medium transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas-bg disabled:cursor-not-allowed disabled:opacity-60';

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    children,
    className,
    disabled,
    isLoading = false,
    loadingLabel,
    type = 'button',
    variant = 'primary',
    ...buttonProps
  },
  ref
) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      {...buttonProps}
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading}
      aria-disabled={isDisabled}
      className={[baseButtonClasses, variantClasses[variant], className]
        .filter(Boolean)
        .join(' ')}
    >
      {isLoading ? (
        <>
          <span
            className="h-6 w-6 animate-spin rounded-full border-2 border-current border-r-transparent"
            aria-hidden="true"
          />
          {loadingLabel && <span>{loadingLabel}</span>}
        </>
      ) : (
        children
      )}
    </button>
  );
});