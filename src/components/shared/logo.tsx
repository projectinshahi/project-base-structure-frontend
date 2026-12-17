import Image from 'next/image';
import Link from 'next/link';
import { site } from '@/config/site';
import { cn } from '@/lib/utils';

/** Brand mark + name (or the full logo images from site config). */
export function Logo({
  href = '/',
  showName = true,
  className,
}: {
  href?: string;
  /** Hide the wordmark (collapsed sidebar). */
  showName?: boolean;
  className?: string;
}) {
  const full = site.logo.full;
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/70',
        className,
      )}
    >
      {full && showName ? (
        <>
          <Image
            src={full.light}
            alt={site.name}
            width={full.width}
            height={full.height}
            className="dark:hidden"
            priority
          />
          <Image
            src={full.dark}
            alt={site.name}
            width={full.width}
            height={full.height}
            className="hidden dark:block"
            priority
          />
        </>
      ) : (
        <>
          <Image
            src={site.logo.mark}
            alt={showName ? '' : site.name}
            width={28}
            height={28}
            className="size-7 shrink-0"
            priority
          />
          {showName && (
            <span className="font-display text-[1.0625rem] font-semibold whitespace-nowrap">
              {site.name}
            </span>
          )}
        </>
      )}
    </Link>
  );
}
