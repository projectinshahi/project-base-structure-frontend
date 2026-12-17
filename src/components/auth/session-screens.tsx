'use client';

import { CloudOff, RotateCw } from 'lucide-react';
import { useState } from 'react';
import { Logo } from '@/components/shared/logo';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { restoreSession } from '@/lib/auth/session';

/** Full-screen placeholder while the session is being restored (no protected content flashes). */
export function SessionLoading({ label = 'Checking your session…' }: { label?: string }) {
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div role="status" className="flex flex-col items-center gap-5 text-sm text-muted-foreground">
        <Logo />
        <span className="flex items-center gap-2.5">
          <Spinner decorative className="size-4 text-primary" />
          {label}
        </span>
      </div>
    </div>
  );
}

/**
 * The backend couldn't be reached while restoring the session. Not a sign-out: the session may
 * still be valid, so the user can simply try again.
 */
export function SessionUnavailable({ message }: { message?: string | null }) {
  const [retrying, setRetrying] = useState(false);
  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div role="alert" className="flex max-w-sm flex-col items-center text-center">
        <Logo className="mb-10" />
        <div className="mb-4 grid size-11 place-items-center rounded-xl bg-warning-soft text-warning">
          <CloudOff className="size-5" aria-hidden />
        </div>
        <h1 className="font-display text-xl font-semibold">Can’t reach the server</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {message ?? 'The service isn’t responding.'} You’re still signed in; try again in a
          moment.
        </p>
        <Button
          className="mt-6"
          variant="outline"
          loading={retrying}
          onClick={() => {
            setRetrying(true);
            void restoreSession().finally(() => setRetrying(false));
          }}
        >
          <RotateCw />
          Try again
        </Button>
      </div>
    </div>
  );
}
