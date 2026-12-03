import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';

interface ColorFieldProps {
  value: string;
  onChange: (value: string) => void;
  onStart?: () => void;
  className?: string;
  allowAlpha?: boolean;
}

function toHex(value: string): string {
  const trimmed = value.trim();
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed;
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    return `#${trimmed
      .slice(1)
      .split('')
      .map((char) => char + char)
      .join('')}`;
  }
  return '#ffffff';
}

export function ColorField({ value, onChange, onStart, className }: ColorFieldProps) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-lg border border-line bg-ink-850 p-1',
        className,
      )}
    >
      <span className="relative size-7 shrink-0 overflow-hidden rounded-md border border-white/15">
        <span className="absolute inset-0" style={{ background: value }} />
        <input
          type="color"
          value={toHex(value)}
          aria-label="Color"
          onFocus={onStart}
          onChange={(event) => onChange(event.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </span>
      <input
        value={draft}
        spellCheck={false}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          if (draft.trim() && draft !== value) onChange(draft.trim());
          else setDraft(value);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.currentTarget.blur();
          }
        }}
        className="h-7 min-w-0 flex-1 bg-transparent font-mono text-xs text-fg outline-none placeholder:text-fg-dim"
      />
    </div>
  );
}
