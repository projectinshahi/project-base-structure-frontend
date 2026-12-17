import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { routes } from '@/constants/routes';
import { site } from '@/config/site';
import { ConsolePreview } from './console-preview';

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b">
      <div
        className="absolute inset-0 bg-blueprint [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-(--content-max-width) items-center gap-12 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:px-8 lg:pt-24 lg:pb-28">
        <div className="animate-fade-up">
          <h1 className="font-display text-[2.75rem] leading-[1.02] font-semibold text-balance sm:text-6xl lg:text-[4.25rem]">
            Run the business from one calm workspace.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">{site.description}</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href={routes.dashboard}>
                Open dashboard
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link href="/#how-it-works">See how it works</Link>
            </Button>
          </div>
        </div>
        <div className="animate-fade-up [animation-delay:120ms]">
          <ConsolePreview />
        </div>
      </div>
    </section>
  );
}
