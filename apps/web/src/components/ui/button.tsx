/** shadcn-style Button with trading-desk variants. `shine` adds a moving sheen (Magic UI ShimmerButton idea). */
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'ui-btn relative inline-flex select-none items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-xl font-medium transition-all duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40',
  {
    variants: {
      variant: {
        primary:
          'ui-btn-primary bg-accent text-on-accent shadow-[0_0_0_1px_color-mix(in_oklab,var(--color-accent)_40%,transparent),0_8px_30px_-8px_color-mix(in_oklab,var(--color-accent)_55%,transparent)] hover:brightness-110',
        secondary: 'border border-line-strong bg-panel-strong text-fg hover:bg-fg/10',
        ghost: 'ui-btn-ghost text-muted hover:bg-fg/5 hover:text-fg',
        bid: 'border border-bid/30 bg-bid/10 text-bid hover:bg-bid/20',
        ask: 'border border-ask/30 bg-ask/10 text-ask hover:bg-ask/20',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
);

interface Props extends ComponentPropsWithoutRef<'button'>, VariantProps<typeof buttonVariants> {
  shine?: boolean;
}

export function Button({ className, variant, size, shine, children, type, ...props }: Props) {
  return (
    <button
      type={type ?? 'button'}
      data-slot="button"
      data-variant={variant ?? 'secondary'}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {shine && (
        <span
          aria-hidden
          data-slot="sheen"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 animate-[sheen_2.8s_ease-in-out_infinite] bg-linear-to-r from-transparent via-white/45 to-transparent"
        />
      )}
      {children}
    </button>
  );
}
