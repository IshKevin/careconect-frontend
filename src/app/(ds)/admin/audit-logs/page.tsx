'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuthHooks } from '@/hooks/useAuth';
import api from '@/lib/api/api';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/label';
import { DataTable, Empty, Loading, Notice, PageHeader, Section } from '@/components/dashboard/common';
import { FIELD } from '@/components/platform/shared';

import { ChevronLeft, ChevronRight, Download, RefreshCcw, ScrollText } from 'lucide-react';

// AD09: search the audit trail by who acted, whom it was about, what was done and how it ended.
// The server filters; reading this page is itself recorded.

interface Log {
  id: string;
  action: string;
  timestamp: string;
  userId?: string;
  details?: Record<string, unknown> | null;
  ipAddress?: string | null;
}

interface Body {
  logs: Log[];
  pagination: { page: number; limit: number; count: number };
}

interface Filters {
  startDate: string;
  endDate: string;
  actorId: string;
  subjectId: string;
  action: string;
  outcome: string;
  actorRole: string;
  page: number;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ROLES = ['patient', 'doctor', 'nurse', 'staff', 'sponsor', 'admin', 'super_admin'];
const today = () => new Date().toISOString().split('T')[0];
const EMPTY: Filters = { startDate: '2024-01-01', endDate: today(), actorId: '', subjectId: '', action: '', outcome: '', actorRole: '', page: 1 };
const LIMIT = 25;

export default function AuditLogsPage() {
  const { user } = useAuthHooks();
  const [logs, setLogs] = useState<Log[]>([]);
  const [pagination, setPagination] = useState<Body['pagination'] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // What is typed, and what was last searched.
  const [draft, setDraft] = useState<Filters>(EMPTY);
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const params: Record<string, string | number> = { startDate: filters.startDate, endDate: filters.endDate, page: filters.page, limit: LIMIT };
        for (const key of ['actorId', 'subjectId', 'action', 'outcome', 'actorRole'] as const) if (filters[key].trim()) params[key] = filters[key].trim();
        const res = await api.get<Body | { data: Body }>('/admin/audit-logs', { params });
        const body = res.data && 'data' in res.data ? res.data.data : (res.data as Body);
        setLogs(Array.isArray(body?.logs) ? body.logs : []);
        setPagination(body?.pagination ?? null);
      } catch (err: unknown) {
        setLogs([]);
        setPagination(null);
        const e = err as { response?: { data?: { message?: string; error?: { message?: string } } } };
        setError(e.response?.data?.error?.message || e.response?.data?.message || 'Audit logs could not be loaded.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, filters, tick]);

  const totalPages = useMemo(() => (pagination ? Math.max(1, Math.ceil(pagination.count / pagination.limit)) : 1), [pagination]);
  const badId = (v: string) => v.trim() !== '' && !UUID.test(v.trim());

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    if (badId(draft.actorId) || badId(draft.subjectId)) return setError('An account id looks like 8-4-4-4-12 letters and digits. Copy it from the user’s page.');
    setFilters({ ...draft, page: 1 });
  };
  const reset = () => { setDraft(EMPTY); setFilters(EMPTY); };
  const goPage = (p: number) => setFilters({ ...filters, page: Math.min(Math.max(1, p), totalPages) });
  const set = (key: keyof Filters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setDraft({ ...draft, [key]: e.target.value });

  const exportCSV = () => {
    const rows = [
      ['ID', 'Action', 'Timestamp', 'User ID', 'Outcome', 'Details (JSON)'],
      ...logs.map((l) => [l.id, l.action, new Date(l.timestamp).toISOString(), l.userId ?? '', String(l.details?.outcome ?? ''), JSON.stringify(l.details ?? {})]),
    ];
    const csv = rows.map((r) => r.map((x) => `"${String(x ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${today()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!user) return <Empty>Please log in to view the audit logs page.</Empty>;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit logs"
        description="A record of sign-ins, record views, changes and admin actions. Opening this page is recorded too."
        actions={
          <>
            <Button type="button" variant="outline" onClick={() => setTick((t) => t + 1)} disabled={loading}>
              <RefreshCcw className={loading ? 'size-4 animate-spin' : 'size-4'} /> Refresh
            </Button>
            <Button type="button" variant="outline" onClick={exportCSV} disabled={!logs.length}>
              <Download className="size-4" /> Export this page
            </Button>
          </>
        }
      />

      {error && <Notice tone="error">{error}</Notice>}

      <Section flush title="Activity" description={pagination ? `Page ${pagination.page} of ${totalPages} · ${pagination.count} entries` : undefined}>
        <form onSubmit={search} className="grid gap-3 border-b border-border px-5 py-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="grid gap-1.5">
            <Label htmlFor="log-start" className="text-xs text-muted-foreground">From</Label>
            <Input id="log-start" type="date" value={draft.startDate} onChange={set('startDate')} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="log-end" className="text-xs text-muted-foreground">To</Label>
            <Input id="log-end" type="date" value={draft.endDate} onChange={set('endDate')} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="log-action" className="text-xs text-muted-foreground">Action contains</Label>
            <Input id="log-action" value={draft.action} onChange={set('action')} placeholder="e.g. settings, incidents, login" />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="log-outcome" className="text-xs text-muted-foreground">Outcome</Label>
            <select id="log-outcome" className={FIELD} value={draft.outcome} onChange={set('outcome')}>
              <option value="">Any</option>
              <option value="success">Succeeded</option>
              <option value="failed">Refused or failed</option>
              <option value="in_progress">Not finished</option>
            </select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="log-actor" className="text-xs text-muted-foreground">Done by (account id)</Label>
            <Input id="log-actor" value={draft.actorId} onChange={set('actorId')} className="font-mono" aria-invalid={badId(draft.actorId)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="log-subject" className="text-xs text-muted-foreground">About (account id)</Label>
            <Input id="log-subject" value={draft.subjectId} onChange={set('subjectId')} className="font-mono" aria-invalid={badId(draft.subjectId)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="log-role" className="text-xs text-muted-foreground">Role of the person acting</Label>
            <select id="log-role" className={FIELD} value={draft.actorRole} onChange={set('actorRole')}>
              <option value="">Any</option>
              {ROLES.map((r) => <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <div className="flex items-end gap-2">
            <Button type="submit" disabled={loading}>Search</Button>
            <Button type="button" variant="ghost" onClick={reset}>Clear</Button>
          </div>
        </form>

        {loading && !logs.length ? (
          <div className="p-5"><Loading /></div>
        ) : logs.length ? (
          <div className="max-h-[60vh] overflow-y-auto">
            <DataTable>
              <thead>
                <tr><th>Action</th><th>Time</th><th>Done by</th><th>Outcome</th><th>Details</th></tr>
              </thead>
              <tbody>
                {logs.map((log) => {
                  const d = log.details ?? {};
                  const { outcome, actorRole, subjectUserId, ...rest } = d as { outcome?: string; actorRole?: string; subjectUserId?: string } & Record<string, unknown>;
                  return (
                    <tr key={log.id}>
                      <td className="whitespace-nowrap font-medium text-slate-900">{log.action}</td>
                      <td className="whitespace-nowrap text-slate-600">{new Date(log.timestamp).toLocaleString('en-GB')}</td>
                      <td className="whitespace-nowrap">
                        {log.userId ? (
                          <button type="button" className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700 hover:bg-slate-200" title="Show only this person's actions"
                            onClick={() => { const next = { ...EMPTY, startDate: filters.startDate, endDate: filters.endDate, actorId: log.userId! }; setDraft(next); setFilters(next); }}>
                            {log.userId}
                          </button>
                        ) : <span className="text-muted-foreground">—</span>}
                        {actorRole ? <div className="text-xs text-muted-foreground">{String(actorRole).replace(/_/g, ' ')}</div> : null}
                      </td>
                      <td className="whitespace-nowrap text-xs">{outcome === 'success' ? 'Succeeded' : outcome === 'failed' ? `Refused or failed${d.statusCode ? ` (${d.statusCode})` : ''}` : outcome ? String(outcome) : '—'}</td>
                      <td className="min-w-64 text-xs">
                        {subjectUserId ? <div><span className="font-medium text-slate-500">About:</span> <span className="font-mono">{String(subjectUserId)}</span></div> : null}
                        {Object.keys(rest).length ? (
                          <details className="text-slate-600">
                            <summary className="cursor-pointer select-none font-medium text-brand-600">More</summary>
                            <pre className="mt-1 overflow-auto rounded-lg bg-slate-50 p-2 ring-1 ring-border">{JSON.stringify(rest, null, 2)}</pre>
                          </details>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </DataTable>
          </div>
        ) : (
          <Empty icon={ScrollText} action={<Button variant="outline" size="sm" onClick={reset}>Reset filters</Button>}>No audit logs match.</Empty>
        )}

        {pagination && logs.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-5 py-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">Page {pagination.page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={pagination.page <= 1 || loading} onClick={() => goPage(pagination.page - 1)}><ChevronLeft className="size-4" /> Previous</Button>
              <Button variant="outline" size="sm" disabled={pagination.page >= totalPages || loading} onClick={() => goPage(pagination.page + 1)}>Next <ChevronRight className="size-4" /></Button>
            </div>
          </div>
        )}
      </Section>
    </div>
  );
}
