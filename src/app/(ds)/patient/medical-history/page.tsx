'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Activity, CheckCircle2, ClipboardList, FileHeart, Paperclip, Pill, Search, ShieldAlert } from 'lucide-react';
import { useAuthHooks } from '@/hooks/useAuth';
import api from '@/lib/api/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Empty, ErrorState, Loading, PageHeader, Section, StatCard, StatGrid, StatusBadge, formatDate } from '@/components/dashboard/common';
import { cn } from '@/lib/utils';
import RecordSource from '@/components/patient/RecordSource';
import { ReadOnlyRecordNotice } from '@/components/patient/ReadOnlyRecordNotice';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/healthRecord';
import statusText from '@/i18n/messages/status';

const SEVERITY_KEY: Record<string, keyof typeof text.en> = {
  mild: 'severityMild',
  moderate: 'severityModerate',
  severe: 'severitySevere',
  critical: 'severityCritical',
};

const selectClass =
  'h-11 rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20';

type HistoryItem = {
  historyId: string;
  conditionName: string;
  onsetDate?: string;     // ISO
  resolutionDate?: string;
  status?: 'active' | 'resolved' | 'ongoing' | string;
  notes?: string;
  severity?: 'mild' | 'moderate' | 'severe' | string;
  attachments?: Array<{ name: string; url?: string }>;
};

export default function MedicalHistoryPage() {
  const t = useT(text);
  const ts = useT(statusText);
  const { user } = useAuthHooks();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  // UI-only state (doesn't change your backend behavior)
  const [q, setQ] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'resolved' | 'ongoing'>('all');

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/patient/medical-history');
      setHistory(Array.isArray(response?.data?.data) ? response.data.data : []);
    } catch (err: unknown) {
      setError(err ?? true);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const filtered = useMemo(() => {
    let list = [...history];

    const query = q.trim().toLowerCase();
    if (query) {
      list = list.filter(
        i =>
          (i.conditionName ?? '').toLowerCase().includes(query) ||
          (i.notes ?? '').toLowerCase().includes(query)
      );
    }
    if (statusFilter !== 'all') {
      list = list.filter(i => (i.status ?? '').toLowerCase() === statusFilter);
    }
    switch (sortBy) {
      case 'newest':
        list.sort((a, b) => +(new Date(b.onsetDate ?? 0)) - +(new Date(a.onsetDate ?? 0)));
        break;
      case 'oldest':
        list.sort((a, b) => +(new Date(a.onsetDate ?? 0)) - +(new Date(b.onsetDate ?? 0)));
        break;
      case 'name':
        list.sort((a, b) => (a.conditionName ?? '').localeCompare(b.conditionName ?? ''));
        break;
    }
    return list;
  }, [history, q, sortBy, statusFilter]);

  if (!user) return null;

  const countBy = (s: string) => history.filter(i => (i.status ?? '').toLowerCase() === s).length;

  const severityDot = (sev?: string) => {
    const v = (sev ?? '').toLowerCase();
    const label = SEVERITY_KEY[v] ? t(SEVERITY_KEY[v]) : sev ?? '—';
    const c =
      v === 'severe' ? 'bg-rose-500' :
        v === 'moderate' ? 'bg-amber-500' :
          v === 'mild' ? 'bg-emerald-500' : 'bg-slate-300';
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
        <span className={cn('size-2 rounded-full', c)} aria-hidden /> {t('severityLabel', { severity: label })}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('historyTitle')}
        description={t('historyDescription')}
        actions={
          <>
            <Button variant="outline" size="lg" asChild>
              <Link href="/patient/allergies"><ShieldAlert aria-hidden /> {t('allergiesLink')}</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/patient/medications"><Pill aria-hidden /> {t('medicationsLink')}</Link>
            </Button>
          </>
        }
      />

      <ReadOnlyRecordNotice />

      <StatGrid>
        <StatCard label={t('statRecords')} value={loading || error ? '—' : history.length} icon={ClipboardList} />
        <StatCard label={t('statActive')} value={loading || error ? '—' : countBy('active')} icon={Activity} tone="green" />
        <StatCard label={t('statOngoing')} value={loading || error ? '—' : countBy('ongoing')} icon={FileHeart} tone="amber" />
        <StatCard label={t('statResolved')} value={loading || error ? '—' : countBy('resolved')} icon={CheckCircle2} tone="gray" />
      </StatGrid>

      <Section
        title={t('historySection')}
        description={t('showingCount', { count: filtered.length })}
        flush
      >
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-border p-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="h-11 pl-9"
              aria-label={t('searchLabel')}
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'resolved' | 'ongoing')}
              className={selectClass}
              aria-label={t('filterStatus')}
            >
              <option value="all">{t('allStatuses')}</option>
              <option value="active">{ts('active')}</option>
              <option value="ongoing">{ts('ongoing')}</option>
              <option value="resolved">{ts('resolved')}</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'name')}
              className={selectClass}
              aria-label={t('sortLabel')}
            >
              <option value="newest">{t('sortNewest')}</option>
              <option value="oldest">{t('sortOldest')}</option>
              <option value="name">{t('sortName')}</option>
            </select>

            {(q || statusFilter !== 'all' || sortBy !== 'newest') && (
              <Button
                variant="ghost"
                className="col-span-2 h-11 sm:col-span-1"
                onClick={() => { setQ(''); setStatusFilter('all'); setSortBy('newest'); }}
              >
                {t('reset')}
              </Button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="p-5"><Loading rows={4} /></div>
        ) : error ? (
          <ErrorState error={error === true ? undefined : error} onRetry={() => fetchHistory()} />
        ) : filtered.length === 0 ? (
          <Empty icon={FileHeart}>
            {history.length === 0 ? t('historyEmpty') : t('noMatch')}
          </Empty>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((item) => (
              <li key={item.historyId} className="space-y-2 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-slate-900">{item.conditionName}</h3>
                  <StatusBadge value={item.status ?? 'unknown'} />
                  <RecordSource item={item} />
                </div>
                <p className="text-sm text-muted-foreground">
                  {item.resolutionDate
                    ? t('onsetResolved', { date: formatDate(item.onsetDate), resolved: formatDate(item.resolutionDate) })
                    : t('onset', { date: formatDate(item.onsetDate) })}
                </p>
                {(item.severity || item.notes) && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-700">
                    {severityDot(item.severity)}
                    {item.notes && <span className="line-clamp-2 max-w-prose">{item.notes}</span>}
                  </div>
                )}

                {Array.isArray(item.attachments) && item.attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {item.attachments.map((a, idx) => (
                      <a
                        key={idx}
                        href={a.url || '#'}
                        target={a.url ? '_blank' : undefined}
                        rel={a.url ? 'noopener noreferrer' : undefined}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1 text-xs text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={(e) => { if (!a.url) e.preventDefault(); }}
                      >
                        <Paperclip className="size-3.5" aria-hidden /> {a.name || t('fileNumber', { number: idx + 1 })}
                      </a>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
