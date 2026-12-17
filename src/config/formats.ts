/** Locale-aware formatting defaults (used by src/lib/format.ts). Uses the built-in Intl API. */
export const formats = {
  locale: 'en-US',
  /** IANA zone; undefined = the viewer's time zone. */
  timeZone: undefined as string | undefined,
  date: { year: 'numeric', month: 'short', day: 'numeric' } satisfies Intl.DateTimeFormatOptions,
  dateTime: {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  } satisfies Intl.DateTimeFormatOptions,
  time: { hour: '2-digit', minute: '2-digit' } satisfies Intl.DateTimeFormatOptions,
  currency: 'USD',
  pagination: {
    /** Matches the backend default page size. */
    defaultPageSize: 20,
    pageSizeOptions: [10, 20, 50, 100] as const,
  },
} as const;
