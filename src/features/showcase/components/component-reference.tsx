import { ChevronRight } from 'lucide-react';
import { CopyButton } from '@/components/shared/copy-button';
import { Badge } from '@/components/ui/badge';
import { type ComponentDoc, importLine } from '../component-docs';

function Code({ code, label }: { code: string; label: string }) {
  return (
    <div className="flex items-start rounded-lg border bg-muted/50">
      <pre className="min-w-0 flex-1 overflow-x-auto p-3 font-mono text-[0.8125rem] leading-relaxed">
        <code>{code}</code>
      </pre>
      <CopyButton value={code} label={label} className="m-1.5 shrink-0" />
    </div>
  );
}

/** Import path, variants, props and a copyable usage example for one building block. */
export function ComponentReference({ doc, open }: { doc: ComponentDoc; open: boolean }) {
  return (
    <article
      aria-labelledby={`doc-${doc.name}`}
      className="min-w-0 space-y-3 rounded-xl border bg-card p-4 shadow-xs"
    >
      <div className="space-y-1">
        <h3 id={`doc-${doc.name}`} className="font-mono text-sm font-semibold">
          {doc.name}
        </h3>
        <p className="text-sm text-muted-foreground">{doc.summary}</p>
      </div>
      <Code code={importLine(doc)} label={`Copy ${doc.name} import`} />
      {doc.variants?.map((v) => (
        <div key={v.prop} className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[0.75rem] text-muted-foreground">{v.prop}</span>
          {v.values.map((value) => (
            <Badge key={value} variant="secondary" className="font-mono">
              {value}
            </Badge>
          ))}
        </div>
      ))}
      {/* Remounts when a search starts, so matches open and the rest stay compact. */}
      <details key={String(open)} open={open} className="group">
        <summary className="flex cursor-pointer list-none items-center gap-1 text-[0.8125rem] font-medium text-primary outline-none focus-visible:underline [&::-webkit-details-marker]:hidden">
          <ChevronRight
            className="size-3.5 transition-transform group-open:rotate-90"
            aria-hidden
          />
          {doc.props ? 'Props and usage' : 'Usage'}
        </summary>
        <div className="mt-3 space-y-3">
          {doc.props && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[0.8125rem]">
                <caption className="sr-only">{doc.name} props</caption>
                <thead className="text-muted-foreground">
                  <tr className="border-b">
                    <th className="py-1.5 pr-3 font-medium">Prop</th>
                    <th className="py-1.5 pr-3 font-medium">Type</th>
                    <th className="py-1.5 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {doc.props.map(([prop, type, note]) => (
                    <tr key={prop} className="border-b align-top last:border-0">
                      <td className="py-1.5 pr-3 font-mono whitespace-nowrap">{prop}</td>
                      <td className="py-1.5 pr-3 font-mono text-muted-foreground">{type}</td>
                      <td className="py-1.5">{note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Code code={doc.usage} label={`Copy ${doc.name} example`} />
        </div>
      </details>
    </article>
  );
}
