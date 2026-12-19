'use client';

import { RotateCw } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { ErrorPage } from '@/components/layouts/error/error-page';
import { Button } from '@/components/ui/button';
import { routes } from '@/constants/routes';

/** Error boundary for every route below the root layout (500). */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Replace with an error reporting service (Sentry or similar).
    console.error(error);
  }, [error]);

  return (
    <ErrorPage
      code="500"
      title="Something went wrong"
      description="An unexpected error stopped this page from loading. Try again; if it keeps happening, contact support."
      actions={
        <>
          <Button onClick={reset}>
            <RotateCw />
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href={routes.home}>Go to home page</Link>
          </Button>
        </>
      }
      details={
        error.digest ? (
          <>
            Reference <code className="font-mono">{error.digest}</code>
          </>
        ) : undefined
      }
    />
  );
}
