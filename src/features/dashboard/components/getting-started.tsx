import { ArrowUpRight, Blocks, FolderTree, Palette } from 'lucide-react';
import Link from 'next/link';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { features } from '@/config/features';
import { routes } from '@/constants/routes';

const steps = [
  {
    icon: Palette,
    title: 'Make it yours',
    description:
      'Name, logo and SEO in src/config/site.ts; colors and fonts in src/styles/theme.css.',
  },
  {
    icon: FolderTree,
    title: 'Add a feature',
    description:
      'Create src/features/<name> with its components, API endpoints and schemas, then add a route and a navigation entry.',
  },
] as const;

/** Placeholder overview for a new project: replace with the project's own dashboard. */
export function GettingStarted() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {steps.map(({ icon: Icon, title, description }) => (
        <Card key={title}>
          <CardHeader>
            <Icon className="mb-2 size-5 text-primary" aria-hidden />
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
        </Card>
      ))}
      {features.showcase && (
        <Link
          href={routes.showcase}
          className="group rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring/70"
        >
          <Card className="h-full transition-colors group-hover:border-primary/40">
            <CardHeader>
              <Blocks className="mb-2 size-5 text-primary" aria-hidden />
              <CardTitle className="flex items-center gap-1">
                Browse components
                <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </CardTitle>
              <CardDescription>
                Every reusable component and its states. Available in development only.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
      )}
    </div>
  );
}
