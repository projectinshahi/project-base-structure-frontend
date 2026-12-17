import Link from 'next/link';
import { Logo } from '@/components/shared/logo';
import { site } from '@/config/site';
import type { NavItem } from '@/types/navigation';

export function PublicFooter({ navigation }: { navigation: readonly NavItem[] }) {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-(--content-max-width) gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto] lg:px-8">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">{site.description}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm md:justify-end">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-muted-foreground hover:text-foreground"
            >
              {item.title}
            </Link>
          ))}
          <a
            href={`mailto:${site.supportEmail}`}
            className="text-muted-foreground hover:text-foreground"
          >
            {site.supportEmail}
          </a>
        </nav>
      </div>
      <div className="mx-auto max-w-(--content-max-width) px-4 pb-8 text-xs text-muted-foreground sm:px-6 lg:px-8">
        © {new Date().getFullYear()} {site.companyName}. All rights reserved.
      </div>
    </footer>
  );
}
