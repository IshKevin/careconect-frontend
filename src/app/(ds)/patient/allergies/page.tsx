'use client';

import { FormEvent, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Pencil, Plus, Search, ShieldAlert, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Empty, ErrorState, Loading, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { useAddAllergy, useAllergies, useDeleteAllergy, useUpdateAllergy } from '@/hooks/usePatient';
import type { Allergy, AllergenType, CreateAllergyRequest, Severity } from '@/types/patient';
import { cn } from '@/lib/utils';
import RecordSource from '@/components/patient/RecordSource';
import { useT, type TFunction } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/healthRecordAllergies';
import recordText from '@/i18n/messages/healthRecord';
import common from '@/i18n/messages/common';

// Allergies are stored on the server (GET/POST/PUT/DELETE /patient/allergies), so the patient's doctor sees them too.

type Key = keyof typeof text.en;
const TYPES: { value: AllergenType; label: Key }[] = [
  { value: 'drug', label: 'typeDrug' },
  { value: 'food', label: 'typeFood' },
  { value: 'environmental', label: 'typeEnvironmental' },
  { value: 'other', label: 'typeOther' },
];
const typeText = (t: TFunction<typeof text.en>, v: AllergenType) => {
  const o = TYPES.find((x) => x.value === v);
  return o ? t(o.label) : v;
};
const SEVERITIES: Severity[] = ['mild', 'moderate', 'severe', 'critical'];
const SEVERITY_KEY: Record<Severity, keyof typeof recordText.en> = {
  mild: 'severityMild',
  moderate: 'severityModerate',
  severe: 'severitySevere',
  critical: 'severityCritical',
};
const severityText = (tr: TFunction<typeof recordText.en>, s: Severity) => (SEVERITY_KEY[s] ? tr(SEVERITY_KEY[s]) : s);

const SEVERITY_CLASS: Record<Severity, string> = {
  critical: 'bg-rose-100 text-rose-800 ring-rose-600/30',
  severe: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  moderate: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  mild: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
};

const selectClass =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20';
const labelClass = 'text-sm font-medium text-slate-700';

type Draft = { allergenName: string; allergenType: AllergenType; reactionSeverity: Severity; symptoms: string; treatmentNotes: string };
const EMPTY: Draft = { allergenName: '', allergenType: 'drug', reactionSeverity: 'mild', symptoms: '', treatmentNotes: '' };

const toDraft = (a: Allergy): Draft => ({
  allergenName: a.allergenName,
  allergenType: a.allergenType,
  reactionSeverity: a.reactionSeverity ?? 'mild',
  symptoms: a.symptoms ?? '',
  treatmentNotes: a.treatmentNotes ?? '',
});

const toRequest = (d: Draft): CreateAllergyRequest => ({
  allergenName: d.allergenName.trim(),
  allergenType: d.allergenType,
  reactionSeverity: d.reactionSeverity,
  symptoms: d.symptoms.trim(),
  treatmentNotes: d.treatmentNotes.trim(),
});

function AllergyFields({ draft, onChange, idPrefix }: { draft: Draft; onChange: (d: Draft) => void; idPrefix: string }) {
  const t = useT(text);
  const tr = useT(recordText);
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-name`} className={labelClass}>{t('allergicTo')} <span aria-hidden>*</span></label>
        <Input id={`${idPrefix}-name`} className="h-11" required aria-required maxLength={255} placeholder={t('allergicToPlaceholder')} value={draft.allergenName} onChange={(e) => onChange({ ...draft, allergenName: e.target.value })} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-type`} className={labelClass}>{t('type')}</label>
        <select id={`${idPrefix}-type`} className={selectClass} value={draft.allergenType} onChange={(e) => onChange({ ...draft, allergenType: e.target.value as AllergenType })}>
          {TYPES.map((o) => <option key={o.value} value={o.value}>{t(o.label)}</option>)}
        </select>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-severity`} className={labelClass}>{t('severity')}</label>
        <select id={`${idPrefix}-severity`} className={selectClass} value={draft.reactionSeverity} onChange={(e) => onChange({ ...draft, reactionSeverity: e.target.value as Severity })}>
          {SEVERITIES.map((s) => <option key={s} value={s}>{severityText(tr, s)}</option>)}
        </select>
      </div>
      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-symptoms`} className={labelClass}>{t('reaction')}</label>
        <Input id={`${idPrefix}-symptoms`} className="h-11" placeholder={t('reactionPlaceholder')} value={draft.symptoms} onChange={(e) => onChange({ ...draft, symptoms: e.target.value })} />
      </div>
      <div className="space-y-1.5 sm:col-span-2">
        <label htmlFor={`${idPrefix}-notes`} className={labelClass}>{t('notes')}</label>
        <Textarea id={`${idPrefix}-notes`} rows={2} placeholder={t('notesPlaceholder')} value={draft.treatmentNotes} onChange={(e) => onChange({ ...draft, treatmentNotes: e.target.value })} />
      </div>
    </div>
  );
}

export default function AllergiesPage() {
  const t = useT(text);
  const tr = useT(recordText);
  const tc = useT(common);
  const { data: allergies = [], isLoading, error, refetch } = useAllergies();
  const add = useAddAllergy();
  const update = useUpdateAllergy();
  const remove = useDeleteAllergy();

  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Draft>(EMPTY);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allergies;
    return allergies.filter((a) =>
      [a.allergenName, a.symptoms, a.treatmentNotes, a.reactionSeverity, a.allergenType].some((v) => (v ?? '').toLowerCase().includes(q)),
    );
  }, [allergies, query]);

  const severeCount = allergies.filter((a) => a.reactionSeverity === 'severe' || a.reactionSeverity === 'critical').length;

  const onAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.allergenName.trim()) return;
    add.mutate(toRequest(draft), {
      onSuccess: () => {
        setDraft(EMPTY);
        toast.success(t('added'));
      },
      onError: (err) => toast.error(errorText(err, t('saveFailed'))),
    });
  };

  const onSave = (id: string) => {
    if (!editDraft.allergenName.trim()) return;
    update.mutate(
      { id, data: toRequest(editDraft) },
      {
        onSuccess: () => {
          setEditingId(null);
          toast.success(t('updated'));
        },
        onError: (err) => toast.error(errorText(err, t('changeFailed'))),
      },
    );
  };

  const onDelete = (a: Allergy) => {
    if (!window.confirm(t('confirmRemove', { name: a.allergenName }))) return;
    remove.mutate(a.allergyId, {
      onSuccess: () => toast.success(t('removed')),
      onError: (err) => toast.error(errorText(err, t('removeFailed'))),
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
      />

      <Section title={t('addSection')} description={t('addSectionHint')}>
        <form onSubmit={onAdd} className="space-y-4">
          <AllergyFields draft={draft} onChange={setDraft} idPrefix="new" />
          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={add.isPending || !draft.allergenName.trim()}>
              <Plus aria-hidden /> {add.isPending ? tc('saving') : t('addButton')}
            </Button>
          </div>
        </form>
      </Section>

      <Section
        flush
        title={t('listTitle')}
        description={isLoading || error ? undefined : severeCount ? t('countRecordedSevere', { count: allergies.length, severe: severeCount }) : t('countRecorded', { count: allergies.length })}
        action={
          allergies.length > 0 ? (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <Input aria-label={t('searchLabel')} placeholder={t('searchPlaceholder')} value={query} onChange={(e) => setQuery(e.target.value)} className="h-11 pl-9" />
            </div>
          ) : null
        }
      >
        {isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : error ? (
          <ErrorState message={errorText(error, t('loadFailed'))} onRetry={() => refetch()} />
        ) : allergies.length === 0 ? (
          <Empty icon={ShieldAlert}>{t('empty')}</Empty>
        ) : filtered.length === 0 ? (
          <Empty icon={Search}>{t('noMatch', { query })}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((a) => {
              const editing = editingId === a.allergyId;
              const severity = a.reactionSeverity ?? 'mild';
              return (
                <li key={a.allergyId} className="px-5 py-4">
                  {editing ? (
                    <div className="space-y-4">
                      <AllergyFields draft={editDraft} onChange={setEditDraft} idPrefix={`edit-${a.allergyId}`} />
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="lg" onClick={() => setEditingId(null)}>{tc('cancel')}</Button>
                        <Button size="lg" onClick={() => onSave(a.allergyId)} disabled={update.isPending || !editDraft.allergenName.trim()}>
                          {update.isPending ? tc('saving') : t('saveChanges')}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-slate-900">{a.allergenName}</p>
                          <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset', SEVERITY_CLASS[severity])}>{severityText(tr, severity)}</span>
                          <span className="text-xs text-muted-foreground">{typeText(t, a.allergenType)}</span>
                          <RecordSource item={a} />
                        </div>
                        {a.symptoms ? <p className="text-sm text-slate-600">{t('reactionText', { reaction: a.symptoms })}</p> : null}
                        {a.treatmentNotes ? <p className="text-sm text-slate-600">{a.treatmentNotes}</p> : null}
                        {a.createdAt ? <p className="text-xs text-muted-foreground">{t('addedOn', { date: formatDate(a.createdAt) })}</p> : null}
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <Button variant="outline" className="h-11" aria-label={t('editName', { name: a.allergenName })} onClick={() => { setEditingId(a.allergyId); setEditDraft(toDraft(a)); }}>
                          <Pencil aria-hidden /> {tc('edit')}
                        </Button>
                        <Button variant="ghost" className="h-11 text-rose-600 hover:bg-rose-50 hover:text-rose-700" aria-label={t('removeName', { name: a.allergenName })} onClick={() => onDelete(a)} disabled={remove.isPending}>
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
