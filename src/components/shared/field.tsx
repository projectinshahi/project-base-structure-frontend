'use client';

import { type ReactNode, useId } from 'react';
import {
  type Control,
  Controller,
  type ControllerRenderProps,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export interface FieldControlProps {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
  'aria-required': boolean | undefined;
}

/**
 * Label + control + hint + error, wired for accessibility. Use directly for uncontrolled inputs,
 * or through `FormField` with React Hook Form.
 */
export function Field({
  label,
  description,
  error,
  required,
  className,
  children,
}: {
  label: ReactNode;
  description?: ReactNode;
  error?: string | undefined;
  required?: boolean;
  className?: string;
  children: (control: FieldControlProps) => ReactNode;
}) {
  const id = useId();
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={cn('grid gap-2', className)} data-invalid={error ? true : undefined}>
      <Label htmlFor={id} className="data-[invalid=true]:text-destructive">
        {label}
        {required && (
          <span className="font-normal text-muted-foreground" aria-hidden>
            *
          </span>
        )}
      </Label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': [descriptionId, errorId].filter(Boolean).join(' ') || undefined,
        'aria-required': required || undefined,
      })}
      {description && !error && (
        <p id={descriptionId} className="text-[0.8125rem] text-muted-foreground">
          {description}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          className="animate-fade-up text-[0.8125rem] font-medium text-destructive"
          aria-live="polite"
        >
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * A React Hook Form field: validation errors (client Zod schema or server field errors set
 * with `setError`) appear under the control automatically.
 *
 * @example
 * <FormField control={form.control} name="email" label="Email" required
 *   render={({ field, control }) => <Input type="email" {...field} {...control} />} />
 */
export function FormField<T extends FieldValues, N extends FieldPath<T>>({
  control,
  name,
  render,
  ...fieldProps
}: {
  control: Control<T>;
  name: N;
  label: ReactNode;
  description?: ReactNode;
  required?: boolean;
  className?: string;
  render: (props: { field: ControllerRenderProps<T, N>; control: FieldControlProps }) => ReactNode;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field {...fieldProps} error={fieldState.error?.message}>
          {(controlProps) => render({ field, control: controlProps })}
        </Field>
      )}
    />
  );
}
