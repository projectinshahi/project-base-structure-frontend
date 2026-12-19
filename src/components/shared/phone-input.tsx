'use client';

import { Check, ChevronsUpDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { type Country, getCountries, parsePhone, toE164 } from '@/lib/phone';
import { cn } from '@/lib/utils';

/**
 * International phone number: searchable country picker + national number. The value is E.164
 * ("+4930123456", or "" when empty). Validate with `phoneSchema` from src/validation/common.ts.
 *
 * @example
 * <FormField control={form.control} name="phone" label="Phone"
 *   render={({ field, control }) => (
 *     <PhoneInput value={field.value} onValueChange={field.onChange} defaultCountry="DE" {...control} />
 *   )} />
 */
export function PhoneInput({
  value,
  onValueChange,
  defaultCountry = 'US',
  locale = 'en',
  disabled,
  className,
  placeholder = 'Phone number',
  ...aria
}: {
  value: string;
  onValueChange: (value: string) => void;
  /** ISO country preselected while the value is empty. */
  defaultCountry?: string;
  /** Language of the country names. */
  locale?: string;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  id?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string | undefined;
  'aria-required'?: boolean | undefined;
}) {
  const countries = useMemo(() => getCountries(locale), [locale]);
  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState<Country>(() => {
    const parsed = value ? parsePhone(value, countries).country : undefined;
    return parsed ?? countries.find((c) => c.code === defaultCountry) ?? (countries[0] as Country);
  });
  // The national part, as typed (spaces and dashes allowed); the value keeps digits only.
  const [national, setNational] = useState(() =>
    value ? parsePhone(value, countries).national : '',
  );

  // Follow changes made outside this input (form reset, loaded data), but not our own echo.
  const [known, setKnown] = useState(value);
  if (value !== known) {
    setKnown(value);
    const parsed = parsePhone(value, countries);
    if (parsed.country) setCountry(parsed.country);
    setNational(value ? parsed.national : '');
  }

  const emit = (next: Country, text: string) => {
    const e164 = toE164(next, text);
    setKnown(e164);
    onValueChange(e164);
  };

  return (
    <div className={cn('flex w-full min-w-0', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-label={`Country calling code: ${country.name} +${country.dial}`}
            disabled={disabled}
            className="shrink-0 gap-1.5 rounded-r-none border-r-0 px-2.5 font-normal"
          >
            <span aria-hidden>{country.flag}</span>
            <span className="text-muted-foreground tabular">+{country.dial}</span>
            <ChevronsUpDown className="size-3.5 text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-0" align="start">
          <Command>
            <CommandInput placeholder="Search country or code…" />
            <CommandList>
              <CommandEmpty>No country found.</CommandEmpty>
              <CommandGroup>
                {countries.map((c) => (
                  <CommandItem
                    key={c.code}
                    value={`${c.name} +${c.dial} ${c.code}`}
                    onSelect={() => {
                      setCountry(c);
                      setOpen(false);
                      emit(c, national);
                    }}
                  >
                    <span aria-hidden>{c.flag}</span>
                    <span className="min-w-0 flex-1 truncate">{c.name}</span>
                    <span className="text-muted-foreground tabular">+{c.dial}</span>
                    {c.code === country.code && <Check className="size-4 text-primary" />}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <Input
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder={placeholder}
        value={national}
        disabled={disabled}
        onChange={(e) => {
          // A pasted or autofilled international number brings its own country.
          const typed = e.target.value.trim();
          const parsed = typed.startsWith('+') ? parsePhone(typed, countries) : undefined;
          const next = parsed?.country ?? country;
          const text = parsed?.country
            ? parsed.national
            : e.target.value.replace(/[^\d\s()-]/g, '');
          setCountry(next);
          setNational(text);
          emit(next, text);
        }}
        className="rounded-l-none"
        {...aria}
      />
    </div>
  );
}
