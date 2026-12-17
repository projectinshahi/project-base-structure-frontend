'use client';

import { fontVariables } from '@/config/fonts';
import '@/styles/globals.css';

/** Last-resort boundary when the root layout itself fails: no providers, plain markup. */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="grid min-h-dvh place-items-center p-6">
        <main className="max-w-md text-center">
          <p className="font-display text-7xl font-semibold text-primary">500</p>
          <h1 className="mt-4 font-display text-2xl font-semibold">
            The application failed to load
          </h1>
          <p className="mt-3 text-muted-foreground">
            Reload the page to try again. If it keeps happening, contact support.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-8 inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-2"
          >
            Try again
          </button>
          {error.digest && (
            <p className="mt-6 text-xs text-muted-foreground">
              Reference <code className="font-mono">{error.digest}</code>
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
