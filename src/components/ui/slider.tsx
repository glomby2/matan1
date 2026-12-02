import * as React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import { cn } from '@/utils/cn';

/**
 * Слайдер (shadcn/ui). `aria-label` передаётся на сами ползунки — именно они
 * имеют роль slider; у двойного слайдера ползунки подписаны «начало»/«конец».
 */
export const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, 'aria-label': ariaLabel, ...props }, ref) => {
  const thumbs = (props.value ?? props.defaultValue ?? [0]).length;
  return (
    <SliderPrimitive.Root
      ref={ref}
      className={cn('relative flex w-full touch-none select-none items-center py-2 data-[disabled]:opacity-50', className)}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted">
        <SliderPrimitive.Range className="absolute h-full bg-[linear-gradient(90deg,var(--cyan),var(--primary),var(--violet))]" />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbs }).map((_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={thumbs > 1 && ariaLabel ? `${ariaLabel}: ${i === 0 ? 'начало' : 'конец'}` : ariaLabel}
          className="block size-4 cursor-grab rounded-full border-2 border-primary bg-background shadow-[0_0_0_4px_var(--glow)] transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
        />
      ))}
    </SliderPrimitive.Root>
  );
});
Slider.displayName = 'Slider';
