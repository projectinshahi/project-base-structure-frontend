import { Specimen } from './specimen';

const COLOR_GROUPS: { label: string; tokens: string[] }[] = [
  { label: 'Brand', tokens: ['primary', 'primary-soft', 'signal'] },
  { label: 'Surfaces', tokens: ['background', 'card', 'secondary', 'muted', 'accent'] },
  { label: 'Lines & text', tokens: ['foreground', 'muted-foreground', 'border', 'ring'] },
  { label: 'Status', tokens: ['success', 'warning', 'info', 'destructive'] },
];

const TYPE_SCALE = [
  {
    label: 'Display · 36',
    className: 'font-display text-4xl font-semibold',
    sample: 'Calm operations',
  },
  {
    label: 'Heading · 24',
    className: 'font-display text-2xl font-semibold',
    sample: 'Quarterly overview',
  },
  { label: 'Title · 16', className: 'text-base font-semibold', sample: 'Pending approvals' },
  {
    label: 'Body · 15',
    className: 'text-[0.9375rem]',
    sample: 'Invoices sync every night at 02:00.',
  },
  {
    label: 'Small · 13',
    className: 'text-muted-foreground text-[0.8125rem]',
    sample: 'Last updated 4 minutes ago',
  },
  { label: 'Mono · 13', className: 'font-mono text-[0.8125rem]', sample: 'req_01HZX4 · 1,284.50' },
];

/** Design tokens as they render in the current theme (switch themes to compare). */
export function Foundations() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Specimen label="Color tokens · theme.css" className="lg:col-span-2">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {COLOR_GROUPS.map((group) => (
            <div key={group.label} className="space-y-2">
              <p className="text-sm font-medium">{group.label}</p>
              <ul className="space-y-1.5">
                {group.tokens.map((token) => (
                  <li key={token} className="flex items-center gap-2.5 text-[0.8125rem]">
                    <span
                      className="size-6 shrink-0 rounded-md border shadow-xs"
                      style={{ background: `var(--${token})` }}
                      aria-hidden
                    />
                    <code className="font-mono text-muted-foreground">--{token}</code>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Specimen>

      <Specimen label="Type scale · Bricolage Grotesque / Instrument Sans / Geist Mono">
        <dl className="space-y-3">
          {TYPE_SCALE.map((t) => (
            <div key={t.label} className="grid gap-0.5 sm:grid-cols-[7.5rem_1fr] sm:items-baseline">
              <dt className="font-mono text-[0.6875rem] text-muted-foreground">{t.label}</dt>
              <dd className={`${t.className} truncate`}>{t.sample}</dd>
            </div>
          ))}
        </dl>
      </Specimen>

      <div className="grid gap-4">
        <Specimen label="Radius · --radius">
          <div className="flex flex-wrap gap-3">
            {['rounded-sm', 'rounded-md', 'rounded-lg', 'rounded-xl', 'rounded-2xl'].map((r) => (
              <div key={r} className="text-center">
                <div className={`size-12 border border-primary/30 bg-primary-soft ${r}`} />
                <p className="mt-1 font-mono text-[0.6875rem] text-muted-foreground">
                  {r.replace('rounded-', '')}
                </p>
              </div>
            ))}
          </div>
        </Specimen>
        <Specimen label="Elevation · --shadow-*">
          <div className="flex flex-wrap gap-4">
            {['shadow-xs', 'shadow-sm', 'shadow-md', 'shadow-lg'].map((s) => (
              <div
                key={s}
                className={`grid h-12 w-16 place-items-center rounded-lg border bg-card ${s}`}
              >
                <span className="font-mono text-[0.6875rem] text-muted-foreground">
                  {s.replace('shadow-', '')}
                </span>
              </div>
            ))}
          </div>
        </Specimen>
      </div>
    </div>
  );
}
