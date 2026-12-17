'use client';

import { FileText, ImageIcon, UploadCloud, X } from 'lucide-react';
import { type DragEvent, useId, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { type FileRejection, type FileRules, validateFiles } from '@/lib/files';
import { formatFileSize } from '@/lib/format';
import { cn } from '@/lib/utils';

/**
 * Drop zone + file list. Controlled (`value` / `onValueChange`); uploading is up to the caller,
 * which can report per-file progress (0–100) by file name.
 */
export function FileUpload({
  value,
  onValueChange,
  accept,
  maxSize,
  maxFiles = 1,
  hint,
  progress,
  disabled,
  className,
  ...aria
}: FileRules & {
  value: readonly File[];
  onValueChange: (files: File[]) => void;
  /** Short help line, e.g. "PNG or JPG, up to 2 MB". */
  hint?: string;
  progress?: Readonly<Record<string, number>>;
  disabled?: boolean;
  className?: string;
  id?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string | undefined;
}) {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);
  const [rejected, setRejected] = useState<FileRejection[]>([]);
  const multiple = maxFiles > 1;

  const add = (files: File[]) => {
    const base = multiple ? value : [];
    const result = validateFiles(files, { accept, maxSize, maxFiles }, base.length);
    setRejected(result.rejected);
    if (result.accepted.length) onValueChange([...base, ...result.accepted]);
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!disabled) add(Array.from(e.dataTransfer.files));
  };

  return (
    <div className={cn('grid gap-3', className)}>
      <label
        htmlFor={aria.id ?? inputId}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        data-dragging={dragging || undefined}
        aria-disabled={disabled || undefined}
        className={cn(
          'group relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-card px-6 py-8 text-center transition-colors hover:border-primary/50 hover:bg-primary-soft/40',
          'has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring/70',
          'data-[dragging]:border-primary data-[dragging]:bg-primary-soft/60',
          aria['aria-invalid'] && 'border-destructive',
          disabled && 'pointer-events-none opacity-50',
        )}
      >
        <span className="grid size-10 place-items-center rounded-full bg-primary-soft text-primary transition-transform group-hover:-translate-y-0.5">
          <UploadCloud className="size-5" aria-hidden />
        </span>
        <span className="text-sm">
          <span className="font-medium text-primary">Choose {multiple ? 'files' : 'a file'}</span>{' '}
          <span className="text-muted-foreground">or drag {multiple ? 'them' : 'it'} here</span>
        </span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
        <input
          id={aria.id ?? inputId}
          type="file"
          className="sr-only"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-invalid={aria['aria-invalid']}
          aria-describedby={aria['aria-describedby']}
          onChange={(e) => {
            add(Array.from(e.target.files ?? []));
            e.target.value = '';
          }}
        />
      </label>

      {rejected.length > 0 && (
        <ul className="grid gap-1" aria-live="polite">
          {rejected.map(({ file, reason }) => (
            <li key={file.name} className="text-[0.8125rem] text-destructive">
              <span className="font-medium">{file.name}</span>: {reason}
            </li>
          ))}
        </ul>
      )}

      {value.length > 0 && (
        <ul className="grid gap-2">
          {value.map((file, index) => {
            const Icon = file.type.startsWith('image/') ? ImageIcon : FileText;
            const percent = progress?.[file.name];
            return (
              <li
                key={`${file.name}-${index.toString()}`}
                className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2.5"
              >
                <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  {percent !== undefined && percent < 100 ? (
                    <Progress
                      value={percent}
                      className="mt-1.5 h-1.5"
                      aria-label={`Uploading ${file.name}`}
                    />
                  ) : (
                    <p className="text-xs text-muted-foreground tabular">
                      {formatFileSize(file.size)}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onValueChange(value.filter((_, i) => i !== index))}
                  aria-label={`Remove ${file.name}`}
                  disabled={disabled}
                  className="grid size-7 place-items-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/70"
                >
                  <X className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
