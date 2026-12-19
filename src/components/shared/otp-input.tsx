'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * One-time code: a single real input (so paste, SMS autofill and screen readers just work)
 * drawn as separate boxes. Digits only by default.
 *
 * @example <OtpInput length={6} value={code} onValueChange={setCode} onComplete={verify} />
 */
export function OtpInput({
  length = 6,
  value,
  onValueChange,
  onComplete,
  alphanumeric = false,
  disabled,
  className,
  'aria-label': ariaLabel,
  ...aria
}: {
  length?: number;
  value: string;
  onValueChange: (value: string) => void;
  /** Called once all boxes are filled. */
  onComplete?: (value: string) => void;
  /** Allow letters too (uppercased). */
  alphanumeric?: boolean;
  disabled?: boolean;
  className?: string;
  id?: string;
  'aria-label'?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string | undefined;
}) {
  const [focused, setFocused] = useState(false);
  const clean = (text: string) =>
    (alphanumeric ? text.toUpperCase().replace(/[^A-Z0-9]/g, '') : text.replace(/\D/g, '')).slice(
      0,
      length,
    );
  const active = Math.min(value.length, length - 1);

  return (
    <div
      className={cn('relative inline-flex gap-2', disabled && 'opacity-50', className)}
      data-invalid={aria['aria-invalid'] || undefined}
    >
      {Array.from({ length }, (_, i) => (
        <div
          key={i}
          aria-hidden
          className={cn(
            'grid size-11 place-items-center rounded-md border border-input bg-card font-mono text-lg font-medium shadow-xs transition-[border-color,box-shadow] dark:bg-input/30',
            focused && i === active && 'border-ring ring-[3px] ring-ring/50',
            aria['aria-invalid'] && 'border-destructive',
          )}
        >
          {value[i] ??
            (focused && i === active ? (
              <span className="h-5 w-px animate-pulse bg-foreground" />
            ) : (
              ''
            ))}
        </div>
      ))}
      <input
        {...aria}
        // With an id, the field's <label> names the input.
        aria-label={ariaLabel ?? (aria.id ? undefined : 'One-time code')}
        value={value}
        disabled={disabled}
        inputMode={alphanumeric ? 'text' : 'numeric'}
        autoComplete="one-time-code"
        pattern={alphanumeric ? undefined : '\\d*'}
        spellCheck={false}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          const next = clean(e.target.value);
          onValueChange(next);
          if (next.length === length && next !== value) onComplete?.(next);
        }}
        className="absolute inset-0 w-full cursor-text bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent"
      />
    </div>
  );
}
