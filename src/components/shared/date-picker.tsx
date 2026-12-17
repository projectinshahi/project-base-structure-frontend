'use client';

import { CalendarDays, X } from 'lucide-react';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useMediaQuery } from '@/hooks/use-media-query';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';

export type { DateRange };

interface TriggerProps {
  id?: string;
  disabled?: boolean;
  className?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string | undefined;
  'aria-label'?: string;
}

function TriggerButton({
  label,
  placeholder,
  className,
  ...props
}: TriggerProps & { label: string | undefined; placeholder: string }) {
  return (
    <Button
      variant="outline"
      className={cn(
        'w-full justify-start px-3 font-normal aria-invalid:border-destructive',
        !label && 'text-muted-foreground',
        className,
      )}
      {...props}
    >
      <CalendarDays className="text-muted-foreground" />
      <span className="truncate">{label ?? placeholder}</span>
    </Button>
  );
}

/** Single date. */
export function DatePicker({
  value,
  onValueChange,
  placeholder = 'Pick a date',
  disabledDays,
  ...trigger
}: TriggerProps & {
  value: Date | undefined;
  onValueChange: (value: Date | undefined) => void;
  placeholder?: string;
  /** e.g. `{ after: new Date() }` to block future dates. */
  disabledDays?: Parameters<typeof Calendar>[0]['disabled'];
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <TriggerButton
          label={value ? formatDate(value) : undefined}
          placeholder={placeholder}
          {...trigger}
        />
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          defaultMonth={value}
          disabled={disabledDays}
          onSelect={(d) => {
            onValueChange(d);
            setOpen(false);
          }}
          autoFocus
        />
        {value && (
          <div className="border-t p-2">
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => onValueChange(undefined)}
            >
              <X />
              Clear date
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysAgo = (n: number) => {
  const d = startOfDay(new Date());
  d.setDate(d.getDate() - n);
  return d;
};

export const DATE_RANGE_PRESETS: { label: string; range: () => DateRange }[] = [
  { label: 'Today', range: () => ({ from: daysAgo(0), to: daysAgo(0) }) },
  { label: 'Last 7 days', range: () => ({ from: daysAgo(6), to: daysAgo(0) }) },
  { label: 'Last 30 days', range: () => ({ from: daysAgo(29), to: daysAgo(0) }) },
  {
    label: 'This month',
    range: () => {
      const now = new Date();
      return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: daysAgo(0) };
    },
  },
];

export function formatDateRange(range: DateRange | undefined) {
  if (!range?.from) return undefined;
  if (!range.to || range.to.getTime() === range.from.getTime()) return formatDate(range.from);
  return `${formatDate(range.from)} – ${formatDate(range.to)}`;
}

/** Date range with quick presets (two months on wide screens, one on phones). */
export function DateRangePicker({
  value,
  onValueChange,
  placeholder = 'Any date',
  ...trigger
}: TriggerProps & {
  value: DateRange | undefined;
  onValueChange: (value: DateRange | undefined) => void;
  placeholder?: string;
}) {
  const wide = useMediaQuery('(min-width: 768px)');
  return (
    <Popover>
      <PopoverTrigger asChild>
        <TriggerButton label={formatDateRange(value)} placeholder={placeholder} {...trigger} />
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="flex flex-col sm:flex-row">
          <div className="flex flex-wrap gap-1 border-b p-2 sm:w-36 sm:flex-col sm:border-r sm:border-b-0">
            {DATE_RANGE_PRESETS.map((preset) => (
              <Button
                key={preset.label}
                variant="ghost"
                size="sm"
                className="justify-start"
                onClick={() => onValueChange(preset.range())}
              >
                {preset.label}
              </Button>
            ))}
            {value?.from && (
              <Button
                variant="ghost"
                size="sm"
                className="justify-start text-muted-foreground"
                onClick={() => onValueChange(undefined)}
              >
                Clear
              </Button>
            )}
          </div>
          <Calendar
            mode="range"
            selected={value}
            defaultMonth={value?.from}
            onSelect={onValueChange}
            numberOfMonths={wide ? 2 : 1}
            autoFocus
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
