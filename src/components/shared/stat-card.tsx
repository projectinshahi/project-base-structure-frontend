import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/**
 * One headline number. Pass `loading` while it is fetched; `href` makes the whole card a link
 * to the detailed view.
 *
 * @example <StatCard label="Active users" value={formatNumber(64)} icon={UserCheck} />
 */
export function StatCard({
  label,
  value,
  icon: Icon,
  description,
  change,
  loading = false,
  href,
  className,
}: {
  label: string;
  value: ReactNode;
  icon?: LucideIcon;
  /** Small print under the number, e.g. "of 120 total". */
  description?: ReactNode;
  /** Change badge, e.g. { value: '+12%', tone: 'success' }. */
  change?: { value: string; tone?: 'success' | 'warning' | 'destructive' | 'secondary' };
  loading?: boolean;
  href?: string;
  className?: string;
}) {
  const card = (
    <Card
      className={cn(
        'h-full gap-2',
        href &&
          'transition-colors group-hover/stat:border-primary/40 group-hover/stat:bg-accent/40',
        className,
      )}
    >
      <CardHeader className="flex items-center justify-between gap-3">
        <CardDescription>{label}</CardDescription>
        {Icon && <Icon className="size-4 text-muted-foreground" aria-hidden />}
      </CardHeader>
      <CardContent className="space-y-1">
        {loading ? (
          <Skeleton className="h-8 w-20" aria-label={`Loading ${label}`} />
        ) : (
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-display text-2xl font-semibold tabular">{value}</p>
            {change && <Badge variant={change.tone ?? 'success'}>{change.value}</Badge>}
          </div>
        )}
        {description && <p className="text-[0.8125rem] text-muted-foreground">{description}</p>}
      </CardContent>
    </Card>
  );
  return href ? (
    <Link
      href={href}
      className="group/stat block rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
    >
      {card}
    </Link>
  ) : (
    card
  );
}
