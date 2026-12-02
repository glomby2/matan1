import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

const alertVariants = cva('flex gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0', {
  variants: {
    variant: {
      info: 'border-primary/25 bg-primary/8 text-foreground [&>svg]:text-primary',
      warning: 'border-warning/30 bg-warning/8 text-foreground [&>svg]:text-warning',
      error: 'border-destructive/30 bg-destructive/8 text-foreground [&>svg]:text-destructive',
      success: 'border-success/30 bg-success/8 text-foreground [&>svg]:text-success',
    },
  },
  defaultVariants: { variant: 'info' },
});

const ICONS = { info: Info, warning: AlertTriangle, error: XCircle, success: CheckCircle2 };

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof alertVariants> {
  title?: string;
}

export function Alert({ className, variant = 'info', title, children, ...props }: AlertProps) {
  const Icon = ICONS[variant ?? 'info'];
  return (
    <div role={variant === 'error' ? 'alert' : 'status'} className={cn(alertVariants({ variant }), className)} {...props}>
      <Icon aria-hidden />
      <div className="min-w-0">
        {title && <p className="mb-0.5 font-medium">{title}</p>}
        <div className="text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}
