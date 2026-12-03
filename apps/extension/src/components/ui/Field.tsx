import { cn } from '@/lib/cn';

interface FieldProps {
  label?: string;
  hint?: string;
  suffix?: string;
  className?: string;
  children: React.ReactNode;
}

export function Field({ label, hint, suffix, className, children }: FieldProps) {
  return (
    <label className={cn('flex flex-col gap-1.5', className)}>
      {(label || suffix) && (
        <span className="flex items-baseline justify-between gap-2">
          {label && (
            <span className="text-[11px] font-medium tracking-wide text-fg-muted">{label}</span>
          )}
          {suffix && <span className="font-mono text-[11px] text-fg-dim">{suffix}</span>}
        </span>
      )}
      {children}
      {hint && <span className="text-[11px] leading-relaxed text-fg-dim">{hint}</span>}
    </label>
  );
}

export function Section({
  title,
  action,
  children,
  className,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('flex flex-col gap-3', className)}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-2">
          {title && (
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-dim">
              {title}
            </h2>
          )}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
