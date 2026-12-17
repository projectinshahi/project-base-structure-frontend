'use client';

import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { validateFiles } from '@/lib/files';
import { cn } from '@/lib/utils';

/**
 * A single image with a live preview: choose, replace or remove. The caller uploads in
 * `onFileSelect` (return the upload promise) and passes the stored image's URL back as `value`.
 * The chosen file is previewed until that promise settles.
 *
 * @example
 * <ImageUpload value={user.avatarUrl} onFileSelect={upload} onRemove={remove}
 *   busy={isRemoving} label="Profile photo" accept="image/png,image/jpeg,image/webp"
 *   maxSize={2 * 1024 * 1024} shape="circle" />
 */
export function ImageUpload({
  value,
  onFileSelect,
  onRemove,
  busy = false,
  label = 'Image',
  hint,
  accept = 'image/png,image/jpeg,image/webp,image/gif',
  maxSize,
  shape = 'square',
  fallback,
  disabled,
  className,
}: {
  /** URL of the current image, or null. */
  value: string | null | undefined;
  onFileSelect: (file: File) => unknown;
  /** Omit to hide the remove button. */
  onRemove?: () => unknown;
  /** External work in progress (e.g. removing). */
  busy?: boolean;
  label?: string;
  hint?: string;
  accept?: string;
  /** Bytes. */
  maxSize?: number;
  shape?: 'square' | 'circle';
  /** Shown when there is no image (e.g. initials). */
  fallback?: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const inputId = useId();
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const working = busy || preview !== null;
  const shown = preview ?? value ?? null;
  const rounded = shape === 'circle' ? 'rounded-full' : 'rounded-xl';

  return (
    <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-center', className)}>
      <div
        className={cn(
          'relative grid size-24 shrink-0 place-items-center overflow-hidden border bg-muted text-muted-foreground',
          rounded,
        )}
      >
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element -- local object URLs and API-served images
          <img src={shown} alt={`${label} preview`} className="size-full object-cover" />
        ) : (
          (fallback ?? <ImagePlus className="size-6" aria-hidden />)
        )}
        {working && (
          <div className="absolute inset-0 grid place-items-center bg-background/60">
            <Spinner className="size-5 text-primary" />
          </div>
        )}
      </div>
      <div className="grid gap-2">
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm" disabled={disabled || working}>
            <label htmlFor={inputId} className="cursor-pointer has-[input:focus-visible]:ring-2">
              <Upload />
              {value ? 'Replace' : 'Upload'}
              <input
                id={inputId}
                type="file"
                accept={accept}
                className="sr-only"
                disabled={disabled || working}
                aria-label={`${value ? 'Replace' : 'Upload'} ${label.toLowerCase()}`}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  const { accepted, rejected } = validateFiles([file], { accept, maxSize });
                  setError(rejected[0]?.reason ?? null);
                  const chosen = accepted[0];
                  if (!chosen) return;
                  const url = URL.createObjectURL(chosen);
                  setPreview(url);
                  void Promise.resolve(onFileSelect(chosen))
                    .catch(() => undefined)
                    .finally(() => {
                      URL.revokeObjectURL(url);
                      setPreview(null);
                    });
                }}
              />
            </label>
          </Button>
          {onRemove && value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled || working}
              onClick={() => void onRemove()}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 />
              Remove
            </Button>
          )}
        </div>
        {error ? (
          <p className="text-[0.8125rem] font-medium text-destructive" aria-live="polite">
            {error}
          </p>
        ) : (
          hint && <p className="text-[0.8125rem] text-muted-foreground">{hint}</p>
        )}
      </div>
    </div>
  );
}
