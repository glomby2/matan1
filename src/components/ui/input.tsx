import * as React from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, invalid, ...props }, ref) => (
  <input
    ref={ref}
    aria-invalid={invalid || undefined}
    className={cn(
      'flex h-10 w-full rounded-lg border border-input bg-background/60 px-3 py-2 font-mono text-sm text-foreground tabular-nums transition-colors',
      'placeholder:text-subtle-foreground focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25',
      'disabled:cursor-not-allowed disabled:opacity-50',
      invalid && 'border-destructive/70 focus-visible:border-destructive focus-visible:ring-destructive/25',
      className,
    )}
    {...props}
  />
));
Input.displayName = 'Input';
