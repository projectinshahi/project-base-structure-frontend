import { ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { routes } from '@/constants/routes';
import { Display } from './display';
import { Feedback } from './feedback';
import { Buttons, ControlStates, ExampleForm } from './form-controls';
import { Foundations } from './foundations';
import { MembersTableDemo } from './members-table-demo';
import { ShowcaseSection } from './specimen';

const SECTIONS = [
  {
    id: 'foundations',
    title: 'Foundations',
    description: 'Tokens from src/styles/theme.css. Switch the theme to compare light and dark.',
    body: <Foundations />,
  },
  { id: 'buttons', title: 'Buttons', body: <Buttons /> },
  {
    id: 'controls',
    title: 'Form controls',
    description:
      'Default, error and disabled states. Every control is wired to its label, hint and error.',
    body: <ControlStates />,
  },
  {
    id: 'form',
    title: 'Form example',
    description: 'React Hook Form + Zod. Submit it empty to see validation.',
    body: <ExampleForm />,
  },
  { id: 'display', title: 'Display', body: <Display /> },
  {
    id: 'feedback',
    title: 'Feedback',
    description: 'Toasts, alerts, dialogs and the loading, empty and error states.',
    body: <Feedback />,
  },
  {
    id: 'data-table',
    title: 'Data table',
    description:
      'Server-side pagination, sorting, search, filters, date range, selection, column visibility and row actions. Switch the simulated response to see loading, error and empty states.',
    body: <MembersTableDemo />,
  },
];

/** Every reusable component and its states, on one page. Development builds only. */
export function ShowcasePage() {
  return (
    <div className="space-y-12">
      <div className="space-y-5">
        <PageHeader
          title={
            <span className="flex flex-wrap items-center gap-3">
              Components <Badge variant="signal">Development only</Badge>
            </span>
          }
          description="The reusable building blocks of this starter and the states they support. This page is not included in production builds."
          actions={
            <>
              <Button asChild variant="outline" size="sm">
                <Link href={routes.showcaseAdmin}>
                  Admin layout <ExternalLink />
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href={routes.showcaseAuth}>
                  Auth layout <ExternalLink />
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href={routes.home}>
                  Public site <ExternalLink />
                </Link>
              </Button>
            </>
          }
        />
        <nav aria-label="Sections" className="flex flex-wrap gap-1.5">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="rounded-full border bg-card px-3 py-1 text-[0.8125rem] font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/70"
            >
              {s.title}
            </a>
          ))}
        </nav>
      </div>
      {SECTIONS.map((s) => (
        <ShowcaseSection
          key={s.id}
          id={s.id}
          title={s.title}
          {...(s.description ? { description: s.description } : {})}
        >
          {s.body}
        </ShowcaseSection>
      ))}
    </div>
  );
}
