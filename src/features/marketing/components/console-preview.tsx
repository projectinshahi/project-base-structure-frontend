import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/format';

const rows = [
  { name: 'Harbor & Pine Co.', owner: 'M. Okafor', status: 'Active', value: 48200 },
  { name: 'Lumen Freight', owner: 'S. Lindqvist', status: 'Review', value: 12950 },
  { name: 'Atlas Dental Group', owner: 'R. Patel', status: 'Active', value: 31400 },
  { name: 'Northgate Studio', owner: 'A. Moreau', status: 'Paused', value: 6800 },
] as const;

const tone = { Active: 'success', Review: 'warning', Paused: 'secondary' } as const;

/** Illustration of the product built from the real components (static sample content). */
export function ConsolePreview() {
  return (
    <figure
      aria-label="Example of the workspace: an accounts table"
      className="relative rounded-2xl border bg-card p-1.5 shadow-lg"
    >
      <div className="flex items-center gap-1.5 rounded-t-xl border-b bg-background px-4 py-3">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="ml-3 text-xs text-muted-foreground">Accounts</span>
      </div>
      <div className="grid grid-cols-3 gap-px border-b">
        {[
          ['Open accounts', '128'],
          ['Pipeline', formatCurrency(482_000).replace('.00', '')],
          ['Overdue tasks', '3'],
        ].map(([label, value]) => (
          <div key={label} className="bg-card px-4 py-3.5">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 font-display text-xl font-semibold tabular">{value}</p>
          </div>
        ))}
      </div>
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Sample accounts</caption>
        <thead>
          <tr className="text-[0.6875rem] tracking-[0.04em] text-muted-foreground uppercase">
            <th className="px-4 py-2.5 font-medium">Account</th>
            <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Owner</th>
            <th className="px-4 py-2.5 font-medium">Status</th>
            <th className="px-4 py-2.5 text-right font-medium">Value</th>
          </tr>
        </thead>
        <tbody className="divide-y border-t">
          {rows.map((r) => (
            <tr key={r.name}>
              <td className="px-4 py-3 font-medium">{r.name}</td>
              <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">{r.owner}</td>
              <td className="px-4 py-3">
                <Badge variant={tone[r.status]}>{r.status}</Badge>
              </td>
              <td className="px-4 py-3 text-right tabular">{formatCurrency(r.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
