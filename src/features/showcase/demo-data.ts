import type { ListQuery } from '@/lib/api/types';

/** Sample records for the showcase only: a fake "server" so the data table can be exercised. */
export interface DemoMember {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'member';
  status: 'active' | 'invited' | 'suspended';
  createdAt: string;
}

const FIRST = [
  'Amara',
  'Jonas',
  'Priya',
  'Mateo',
  'Hana',
  'Elif',
  'Kofi',
  'Sofia',
  'Ravi',
  'Lena',
  'Tomás',
  'Aiko',
  'Nadia',
  'Owen',
  'Yusuf',
  'Ines',
  'Chen',
  'Maya',
];
const LAST = [
  'Okafor',
  'Berg',
  'Nair',
  'Silva',
  'Sato',
  'Kaya',
  'Mensah',
  'Rossi',
  'Iyer',
  'Vogel',
  'Ruiz',
  'Mori',
  'Haddad',
  'Price',
];
const ROLES: DemoMember['role'][] = ['member', 'member', 'manager', 'member', 'admin'];
const STATUSES: DemoMember['status'][] = ['active', 'active', 'active', 'invited', 'suspended'];
const DAY = 86_400_000;
const ORIGIN = Date.UTC(2026, 11, 15);

export const demoMembers: DemoMember[] = Array.from({ length: 87 }, (_, i) => {
  const first = FIRST[(i * 7) % FIRST.length] ?? 'Alex';
  const last = LAST[(i * 5 + 3) % LAST.length] ?? 'Doe';
  return {
    id: `m-${String(i + 1).padStart(3, '0')}`,
    name: `${first} ${last}`,
    email: `${first}.${last}${i > 20 ? String(i) : ''}@example.com`.toLowerCase(),
    role: ROLES[(i * 3) % ROLES.length] ?? 'member',
    status: STATUSES[(i * 2 + 1) % STATUSES.length] ?? 'active',
    createdAt: new Date(ORIGIN - ((i * 37) % 160) * DAY - i * 3_600_000).toISOString(),
  };
});

export type DemoServerMode = 'normal' | 'slow' | 'error' | 'empty';

/** Applies the standard list query the way the backend does, after a network-like delay. */
export function queryDemoMembers(query: ListQuery, mode: DemoServerMode, signal: AbortSignal) {
  return new Promise<{ data: DemoMember[]; total: number }>((resolve, reject) => {
    const timer = setTimeout(
      () => {
        if (mode === 'error') return reject(new Error('The server returned an error (simulated).'));
        if (mode === 'empty') return resolve({ data: [], total: 0 });
        let rows = demoMembers;
        const q = typeof query.q === 'string' ? query.q.toLowerCase() : '';
        if (q) rows = rows.filter((r) => r.name.toLowerCase().includes(q) || r.email.includes(q));
        for (const key of ['role', 'status'] as const) {
          const values = typeof query[key] === 'string' ? query[key].split(',') : [];
          if (values.length) rows = rows.filter((r) => values.includes(r[key]));
        }
        const from = typeof query.createdFrom === 'string' ? query.createdFrom : undefined;
        const to = typeof query.createdTo === 'string' ? query.createdTo : undefined;
        if (from) rows = rows.filter((r) => r.createdAt.slice(0, 10) >= from);
        if (to) rows = rows.filter((r) => r.createdAt.slice(0, 10) <= to);
        if (typeof query.sort === 'string') {
          const desc = query.sort.startsWith('-');
          const field = query.sort.replace(/^-/, '') as keyof DemoMember;
          rows = [...rows].sort((a, b) => a[field].localeCompare(b[field]) * (desc ? -1 : 1));
        }
        const page = Number(query.page ?? 1);
        const size = Number(query.pageSize ?? 20);
        resolve({ data: rows.slice((page - 1) * size, page * size), total: rows.length });
      },
      mode === 'slow' ? 2500 : 450,
    );
    signal.addEventListener('abort', () => clearTimeout(timer));
  });
}
