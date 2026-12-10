/** Text/number field for answers and quotes; numbers use the mono face. */
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/utils';

export function Input({ className, ...props }: ComponentPropsWithoutRef<'input'>) {
  return (
    <input
      data-slot="input"
      autoComplete="off"
      className={cn(
        'num h-12 w-full rounded-xl border border-line-strong bg-black/30 px-4 text-lg outline-none transition-colors placeholder:text-muted/60 focus:border-accent/60',
        className,
      )}
      {...props}
    />
  );
}
