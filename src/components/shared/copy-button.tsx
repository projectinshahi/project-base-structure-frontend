'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** Copies text to the clipboard and confirms with a check mark. */
export function CopyButton({
  value,
  label = 'Copy',
  className,
}: {
  value: string;
  /** Accessible name, e.g. "Copy usage example". */
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={copied ? 'Copied' : label}
      className={cn('text-muted-foreground', className)}
      onClick={() => {
        navigator.clipboard.writeText(value).then(
          () => setCopied(true),
          () =>
            toast.error('Couldn’t copy', { description: 'Select the text and copy it instead.' }),
        );
      }}
    >
      {copied ? <Check className="text-success" /> : <Copy />}
    </Button>
  );
}
