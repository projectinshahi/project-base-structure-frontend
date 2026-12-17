import { MailCheck } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { routes } from '@/constants/routes';

/** Confirmation after a request that sends an email (the wording never reveals if the account exists). */
export function CheckInbox({
  title = 'Check your inbox',
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-6" role="status">
      <div className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary">
        <MailCheck className="size-5" aria-hidden />
      </div>
      <div className="space-y-2">
        <h1 className="font-display text-[1.75rem] leading-9 font-semibold">{title}</h1>
        <div className="space-y-2 text-muted-foreground">{children}</div>
      </div>
      <Button asChild variant="outline" className="w-full">
        <Link href={routes.login}>Back to sign in</Link>
      </Button>
    </div>
  );
}
