import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ErrorPage } from '@/components/layouts/error/error-page';
import { Button } from '@/components/ui/button';
import { routes } from '@/constants/routes';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <ErrorPage
      code="404"
      title="This page doesn’t exist"
      description="The link may be broken, or the page may have moved. Check the address, or start again from the home page."
      actions={
        <>
          <Button asChild>
            <Link href={routes.home}>
              <ArrowLeft />
              Go to home page
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={routes.dashboard}>Open dashboard</Link>
          </Button>
        </>
      }
    />
  );
}
