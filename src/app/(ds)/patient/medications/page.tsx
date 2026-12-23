'use client';

import { FormEvent, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Pencil, Pill, Plus, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Empty, ErrorState, Loading, PageHeader, Section, StatCard, errorText, formatDate } from '@/components/dashboard/common';
import { useAddMedication, useDeleteMedication, useMedications, useUpdateMedication } from '@/hooks/usePatient';
import type { CreateMedicationRequest, Medication, MedicationRoute } from '@/types/patient';
import { cn } from '@/lib/utils';
import RecordSource from '@/components/patient/RecordSource';
import { useT, type TFunction } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/healthRecordMedications';
import common from '@/i18n/messages/common';

// Medications are stored on the server (GET/POST/PUT/DELETE /patient/medications), so the patient's doctor sees them too.

const ROUTES: { value: MedicationRoute; label: keyof typeof text.en }[] = [
  { value: 'oral', label: 'routeOral' },
  { value: 'injection', label: 'routeInjection' },
  { value: 'topical', label: 'routeTopical' },
  { value: 'inhalation', label: 'routeInhalation' },
  { value: 'other', label: 'routeOther' },
];
const routeText = (t: TFunction<typeof text.en>, v: MedicationRoute | null | undefined) => {
  const r = ROUTES.find((x) => x.value === v);
  return r ? t(r.label) : v ?? '';
};

const selectClass =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20';
const labelClass = 'text-sm font-medium text-slate-700';

type Draft = { medicationName: string; dosage: string; frequency: string; route: MedicationRoute; startDate: string; endDate: string; isActive: boolean };
const EMPTY: Draft = { medicationName: '', dosage: '', frequency: '', route: 'oral', startDate: '', endDate: '', isActive: true };

const day = (v?: string | null) => (v ? v.slice(0, 10) : '');

const toDraft = (m: Medication): Draft => ({
  medicationName: m.medicationName,
  dosage: m.dosage ?? '',
  frequency: m.frequency ?? '',
  route: m.route ?? 'oral',
  startDate: day(m.startDate),
  endDate: day(m.endDate),
  isActive: m.isActive,
});

// New entries leave empty optional fields out; edits send '' so the server clears them.
const toRequest = (d: Draft, forEdit: boolean): CreateMedicationRequest => {
  const opt = (v: string) => (v.trim() ? v.trim() : forEdit ? '' : undefined);
  return {
    medicationName: d.medicationName.trim(),
    dosage: opt(d.dosage),
    frequency: opt(d.frequency),
    route: d.route,
    startDate: opt(d.startDate),
    endDate: opt(d.endDate),
    isActive: d.isActive,
  };
};

function MedicationFields({ draft, onChange, idPrefix }: { draft: Draft; onChange: (d: Draft) => void; idPrefix: string }) {
  const t = useT(text);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
        <label htmlFor={`${idPrefix}-name`} className={labelClass}>{t('medicine')} <span aria-hidden>*</span></label>
        <Input id={`${idPrefix}-name`} className="h-11" required aria-required maxLength={255} placeholder={t('medicinePlaceholder')} value={draft.medicationName} onChange={(e) => onChange({ ...draft, medicationName: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-dosage`} className={labelClass}>{t('dose')}</label>
        <Input id={`${idPrefix}-dosage`} className="h-11" maxLength={100} placeholder={t('dosePlaceholder')} value={draft.dosage} onChange={(e) => onChange({ ...draft, dosage: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-frequency`} className={labelClass}>{t('howOften')}</label>
        <Input id={`${idPrefix}-frequency`} className="h-11" maxLength={100} placeholder={t('howOftenPlaceholder')} value={draft.frequency} onChange={(e) => onChange({ ...draft, frequency: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-route`} className={labelClass}>{t('taken')}</label>
        <select id={`${idPrefix}-route`} className={selectClass} value={draft.route} onChange={(e) => onChange({ ...draft, route: e.target.value as MedicationRoute })}>
          {ROUTES.map((r) => <option key={r.value} value={r.value}>{t(r.label)}</option>)}
        </select>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-start`} className={labelClass}>{t('started')}</label>
        <Input id={`${idPrefix}-start`} className="h-11" type="date" value={draft.startDate} onChange={(e) => onChange({ ...draft, startDate: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-end`} className={labelClass}>{t('ends')}</label>
        <Input id={`${idPrefix}-end`} className="h-11" type="date" min={draft.startDate || undefined} value={draft.endDate} onChange={(e) => onChange({ ...draft, endDate: e.target.value })} />
      </div>
      <label className="flex min-h-11 items-center gap-3 sm:col-span-2 lg:col-span-3">
        <Switch checked={draft.isActive} onCheckedChange={(v) => onChange({ ...draft, isActive: v })} aria-label={t('currentlyTaking')} />
        <span className="text-sm text-slate-700">{t('currentlyTaking')}</span>
      </label>
    </div>
  );
}

export default function MedicationsPage() {
  const t = useT(text);
  const tc = useT(common);
  const { data: medications = [], isLoading, error, refetch } = useMedications();
  const add = useAddMedication();
  const update = useUpdateMedication();
  const remove = useDeleteMedication();

  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Draft>(EMPTY);
  const [query, setQuery] = useState('');
  const [show, setShow] = useState<'active' | 'all'>('active');

  const active = medications.filter((m) => m.isActive);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medications
      .filter((m) => show === 'all' || m.isActive)
      .filter((m) => !q || [m.medicationName, m.dosage, m.frequency].some((v) => (v ?? '').toLowerCase().includes(q)));
  }, [medications, query, show]);

  const onAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.medicationName.trim()) return;
    add.mutate(toRequest(draft, false), {
      onSuccess: () => {
        setDraft(EMPTY);
        toast.success(t('added'));
      },
      onError: (err) => toast.error(errorText(err, t('saveFailed'))),
    });
  };

  const onSave = (id: string) => {
    if (!editDraft.medicationName.trim()) return;
    update.mutate(
      { id, data: toRequest(editDraft, true) },
      {
        onSuccess: () => {
          setEditingId(null);
          toast.success(t('updated'));
        },
        onError: (err) => toast.error(errorText(err, 'The change could not be saved.')),
      },
    );
  };

  const toggleActive = (m: Medication) =>
    update.mutate(
      { id: m.medicationId, data: { isActive: !m.isActive } },
      {
        onSuccess: () => toast.success(m.isActive ? t('markedStopped') : t('markedCurrent')),
        onError: (err) => toast.error(errorText(err, 'The change could not be saved.')),
      },
    );

  const onDelete = (m: Medication) => {
    if (!window.confirm(t('confirmRemove', { name: m.medicationName }))) return;
    remove.mutate(m.medicationId, {
      onSuccess: () => toast.success(t('removed')),
      onError: (err) => toast.error(errorText(err, t('removeFailed'))),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} description={t('description')} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label={t('statCurrent')} value={isLoading || error ? '—' : active.length} icon={Pill} tone="green" />
        <StatCard label={t('statStopped')} value={isLoading || error ? '—' : medications.length - active.length} icon={Pill} tone="gray" />
        <StatCard label={t('statOnRecord')} value={isLoading || error ? '—' : medications.length} icon={Pill} tone="blue" />
      </div>

      <Section title={t('addSection')} description={t('addSectionHint')}>
        <form onSubmit={onAdd} className="space-y-4">
          <MedicationFields draft={draft} onChange={setDraft} idPrefix="new" />
          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={add.isPending || !draft.medicationName.trim()}>
              <Plus aria-hidden /> {add.isPending ? tc('saving') : t('addButton')}
            </Button>
          </div>
        </form>
      </Section>

      <Section
        flush
        title={t('listTitle')}
        action={
          medications.length > 0 ? (
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <div className="inline-flex rounded-lg border border-border bg-slate-50 p-0.5 text-sm" role="group" aria-label={t('showLabel')}>
                {(['active', 'all'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={show === v}
                    onClick={() => setShow(v)}
                    className={cn('min-h-10 rounded-md px-4 font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', show === v ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-800')}
                  >
                    {v === 'active' ? t('showCurrent') : t('showAll')}
                  </button>
                ))}
              </div>
              <div className="relative sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
                <Input aria-label={t('searchLabel')} placeholder={t('searchPlaceholder')} value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 pl-9" />
              </div>
            </div>
          ) : null
        }
      >
        {isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : error ? (
          <ErrorState message={errorText(error, t('loadFailed'))} onRetry={() => refetch()} />
        ) : medications.length === 0 ? (
          <Empty icon={Pill}>{t('empty')}</Empty>
        ) : filtered.length === 0 ? (
          <Empty icon={Search}>{query ? t('noMatch', { query }) : t('noCurrent')}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((m) => {
              const editing = editingId === m.medicationId;
              const details = [m.dosage, m.frequency, routeText(t, m.route)].filter(Boolean).join(' · ');
              return (
                <li key={m.medicationId} className={cn('px-5 py-4', !m.isActive && !editing && 'bg-slate-50/60')}>
                  {editing ? (
                    <div className="space-y-4">
                      <MedicationFields draft={editDraft} onChange={setEditDraft} idPrefix={`edit-${m.medicationId}`} />
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="lg" onClick={() => setEditingId(null)}>{tc('cancel')}</Button>
                        <Button size="lg" onClick={() => onSave(m.medicationId)} disabled={update.isPending || !editDraft.medicationName.trim()}>
                          {update.isPending ? tc('saving') : t('saveChanges')}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 gap-3">
                        <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', m.isActive ? 'bg-violet-50 text-violet-600' : 'bg-slate-100 text-slate-400')}>
                          <Pill className="size-5" aria-hidden />
                        </span>
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className={cn('font-medium', m.isActive ? 'text-slate-900' : 'text-slate-500')}>{m.medicationName}</p>
                            <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset', m.isActive ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' : 'bg-slate-50 text-slate-500 ring-slate-500/20')}>
                              {m.isActive ? t('badgeCurrent') : t('badgeStopped')}
                            </span>
                            <RecordSource item={m} />
                          </div>
                          {details ? <p className="text-sm text-slate-600">{details}</p> : null}
                          {m.startDate || m.endDate ? (
                            <p className="text-xs text-muted-foreground">
                              {m.startDate && m.endDate
                                ? t('sinceUntil', { start: formatDate(m.startDate), end: formatDate(m.endDate) })
                                : m.startDate
                                  ? t('since', { date: formatDate(m.startDate) })
                                  : t('until', { date: formatDate(m.endDate) })}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <Button variant="secondary" className="h-11" onClick={() => toggleActive(m)} disabled={update.isPending}>
                          {m.isActive ? t('markStopped') : t('markCurrent')}
                        </Button>
                        <Button variant="outline" className="h-11" aria-label={t('editName', { name: m.medicationName })} onClick={() => { setEditingId(m.medicationId); setEditDraft(toDraft(m)); }}>
                          <Pencil aria-hidden /> {tc('edit')}
                        </Button>
                        <Button variant="ghost" className="h-11 text-rose-600 hover:bg-rose-50 hover:text-rose-700" aria-label={t('removeName', { name: m.medicationName })} onClick={() => onDelete(m)} disabled={remove.isPending}>
                          <Trash2 aria-hidden /> {tc('remove')}
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </div>
  );
}
