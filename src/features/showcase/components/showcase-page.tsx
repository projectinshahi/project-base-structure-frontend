'use client';

import { ExternalLink, SearchX } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { PageHeader } from '@/components/shared/page-header';
import { SearchInput } from '@/components/shared/search-input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { routes } from '@/constants/routes';
import { COMPONENT_DOCS, type ComponentDoc } from '../component-docs';
import { ComponentReference } from './component-reference';
import { Display } from './display';
import { Feedback } from './feedback';
import { Buttons, ControlStates, ExampleForm } from './form-controls';
import { Foundations } from './foundations';
import { MembersTableDemo } from './members-table-demo';
import { Patterns } from './patterns';
import { ShowcaseSection } from './specimen';

const SECTIONS: { id: string; title: string; description?: string; body?: ReactNode }[] = [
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
  {
    id: 'patterns',
    title: 'Patterns',
    description:
      'Phone number, one-time code, image upload, stat cards, date range, CSV export and the unsaved-changes warning. DateRangePicker already existed; the other six are new.',
    body: <Patterns />,
  },
  {
    id: 'access',
    title: 'Permissions',
    description:
      'Route guards and permission checks. They decide what to show; the API enforces every permission again.',
  },
];

const haystack = (doc: ComponentDoc) =>
  [
    doc.name,
    doc.from,
    doc.summary,
    doc.keywords,
    ...(doc.exports ?? []),
    ...(doc.props?.map(([p]) => p) ?? []),
    ...(doc.variants?.flatMap((v) => v.values) ?? []),
  ]
    .join(' ')
    .toLowerCase();

const matches = (text: string, terms: string[]) => terms.every((t) => text.includes(t));

/** Every reusable component, its states and how to use it, on one page. Development builds only. */
export function ShowcasePage() {
  const [query, setQuery] = useState('');
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const searching = terms.length > 0;

  const visible = SECTIONS.flatMap((section) => {
    const docs = COMPONENT_DOCS.filter((d) => d.section === section.id);
    if (!searching) return [{ section, docs }];
    const sectionHit = matches(
      `${section.title} ${section.description ?? ''}`.toLowerCase(),
      terms,
    );
    const hits = docs.filter((d) => matches(haystack(d), terms));
    return sectionHit || hits.length
      ? [{ section, docs: sectionHit && !hits.length ? docs : hits }]
      : [];
  });

  return (
    <div className="space-y-12">
      <div className="space-y-5">
        <PageHeader
          title={
            <span className="flex flex-wrap items-center gap-3">
              Components <Badge variant="signal">Development only</Badge>
            </span>
          }
          description="The reusable building blocks of this starter, their states and how to use them. This page is not included in production builds."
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
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <SearchInput
            value={query}
            onValueChange={setQuery}
            placeholder="Search components, props or keywords…"
            aria-label="Search components"
            className="lg:w-80"
          />
          <nav aria-label="Sections" className="flex flex-wrap gap-1.5">
            {visible.map(({ section }) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="rounded-full border bg-card px-3 py-1 text-[0.8125rem] font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/70"
              >
                {section.title}
              </a>
            ))}
          </nav>
        </div>
      </div>
      {visible.length === 0 && (
        <EmptyState
          icon={SearchX}
          title={`Nothing matches “${query.trim()}”`}
          description="Try a component name such as Button, a prop such as loading, or a task such as upload."
          action={
            <Button variant="outline" size="sm" onClick={() => setQuery('')}>
              Show all components
            </Button>
          }
        />
      )}
      {visible.map(({ section, docs }) => (
        <ShowcaseSection
          key={section.id}
          id={section.id}
          title={section.title}
          {...(section.description ? { description: section.description } : {})}
        >
          {section.body}
          {docs.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-mono text-[0.6875rem] tracking-wider text-muted-foreground uppercase">
                Reference
              </h3>
              <div className="grid gap-4 lg:grid-cols-2">
                {docs.map((doc) => (
                  <ComponentReference key={doc.name} doc={doc} open={searching} />
                ))}
              </div>
            </div>
          )}
        </ShowcaseSection>
      ))}
    </div>
  );
}
