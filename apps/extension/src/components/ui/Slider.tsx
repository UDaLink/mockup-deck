import * as SliderPrimitive from '@radix-ui/react-slider';
import { cn } from '@/lib/cn';

interface SliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  onStart?: () => void;
  onEnd?: () => void;
  className?: string;
  ariaLabel?: string;
}

export function Slider({
  value,
  min = 0,
  max = 1,
  step = 0.01,
  onChange,
  onStart,
  onEnd,
  className,
  ariaLabel,
}: SliderProps) {
  return (
    <SliderPrimitive.Root
      className={cn('relative flex h-5 w-full touch-none select-none items-center', className)}
      value={[value]}
      min={min}
      max={max}
      step={step}
      aria-label={ariaLabel}
      onPointerDown={onStart}
      onPointerUp={onEnd}
      onValueChange={([next]) => {
        if (next !== undefined) onChange(next);
      }}
    >
      <SliderPrimitive.Track className="relative h-1 w-full grow rounded-full bg-ink-750">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-accent" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb className="block size-3.5 rounded-full border border-white/25 bg-fg shadow-[0_1px_4px_rgba(0,0,0,0.5)] transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60" />
    </SliderPrimitive.Root>
  );
}
