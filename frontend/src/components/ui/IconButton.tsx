/**
 * IconButton — a round, accessible icon button used throughout the top bar and
 * toolbars. Large hit-area and high contrast for smart-board use.
 */
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  children: ReactNode;
}

export function IconButton({
  label,
  active = false,
  children,
  className = '',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl
                  transition-colors duration-200 focus-visible:ring-4
                  disabled:cursor-not-allowed disabled:opacity-40
                  ${
                    active
                      ? 'bg-brand-600 text-white shadow-soft'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-700'
                  } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
