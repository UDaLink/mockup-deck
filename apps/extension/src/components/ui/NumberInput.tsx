import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';

interface NumberInputProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
  className?: string;
  ariaLabel?: string;
}

export function NumberInput({
  value,
  min = -9999,
  max = 9999,
  step = 1,
  suffix,
  onChange,
  className,
  ariaLabel,
}: NumberInputProps) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const commit = () => {
    const parsed = Number(draft);
    if (!Number.isFinite(parsed)) {
      setDraft(String(value));
      return;
    }
    const clamped = Math.min(Math.max(parsed, min), max);
    const rounded = Math.round(clamped * 1000) / 1000;
    setDraft(String(rounded));
    if (rounded !== value) onChange(rounded);
  };

  return (
    <div
      className={cn(
        'flex h-8 items-center rounded-lg border border-line bg-ink-850 focus-within:border-accent/60',
        className,
      )}
    >
      <input
        type="number"
        inputMode="decimal"
        value={draft}
        step={step}
        aria-label={ariaLabel}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur();
        }}
        className="h-full w-full min-w-0 appearance-none bg-transparent px-2.5 font-mono text-xs text-fg outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      {suffix && <span className="pr-2 font-mono text-[10px] text-fg-dim">{suffix}</span>}
    </div>
  );
}
