'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Stethoscope, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Empty, ErrorState, Loading, Notice, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { useAddSymptomCheckin, useSymptomCheckins, useWarningSigns } from '@/hooks/usePatientHealth';
import type { SymptomTrend, WarningSignKey } from '@/types/patient-health';
import { CallEmergencyButton, EmergencyBanner } from '@/components/emergency/CallEmergency';
import { useEmergencyNumber } from '@/hooks/useEmergency';
import { localDate, useInBrowser } from '@/lib/local-time';
import { useI18n, useT } from '@/i18n/I18nProvider';
import { formatDateTime } from '@/i18n/format';
import text from '@/i18n/messages/symptoms';
import common from '@/i18n/messages/common';

// PB03: a check-in is a record for you and your doctor, not a diagnosis. Ticking a warning sign
// shows the emergency advice straight away, before anything is saved.

const TRENDS: { value: SymptomTrend; label: keyof typeof text.en }[] = [
  { value: 'new', label: 'trendNew' },
  { value: 'better', label: 'trendBetter' },
  { value: 'same', label: 'trendSame' },
  { value: 'worse', label: 'trendWorse' },
];

export default function SymptomsPage() {
  const t = useT(text);
  const tc = useT(common);
  const { lang } = useI18n();
  const inBrowser = useInBrowser();
  const { data: signs } = useWarningSigns();
  const { data: checkins, isLoading, error, refetch } = useSymptomCheckins();
  const [symptomError, setSymptomError] = useState(false);
  const add = useAddSymptomCheckin();
  const [symptom, setSymptom] = useState('');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [severity, setSeverity] = useState(3);
  const [trend, setTrend] = useState<SymptomTrend>('new');
  const [startedOn, setStartedOn] = useState('');
  const [warning, setWarning] = useState<WarningSignKey[]>([]);
  const [notes, setNotes] = useState('');
  const [result, setResult] = useState<{ urgent: boolean; level: 'urgent' | 'emergency' | null; advice: string } | null>(null);
  const { number } = useEmergencyNumber();
  const trendText = (v: SymptomTrend) => {
    const o = TRENDS.find((x) => x.value === v);
    return o ? t(o.label) : v;
  };
  const signLabel = Object.fromEntries((signs ?? []).map((s) => [s.key, s.label]));

  const addSymptom = () => {
    const s = symptom.trim();
    if (s && !symptoms.includes(s) && symptoms.length < 10) setSymptoms([...symptoms, s]);
    if (s) setSymptomError(false);
    setSymptom('');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const list = symptom.trim() ? [...symptoms, symptom.trim()] : symptoms;
    if (!list.length) {
      setSymptomError(true);
      return;
    }
    setSymptomError(false);
    try {
      const saved = await add.mutateAsync({
        symptoms: list,
        severity,
        trend,
        warningSigns: warning,
        ...(startedOn ? { startedOn } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      });
      const level = saved.triageLevel === 'emergency' || saved.triageLevel === 'urgent' ? saved.triageLevel : saved.urgent ? 'emergency' : null;
      setResult({ urgent: level !== null, level, advice: saved.advice ?? '' });
      setSymptoms([]);
      setSymptom('');
      setWarning([]);
      setNotes('');
      setStartedOn('');
      setSeverity(3);
      setTrend('new');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} description={t('description')} />

      {result?.urgent ? (
        <EmergencyBanner level={result.level ?? 'emergency'} advice={result.advice} />
      ) : warning.length ? (
        <Notice tone="error">
          <p className="font-semibold">{t('mayBeEmergency')}</p>
          <p className="mt-1">{t('callOrGo', { number })}</p>
          <CallEmergencyButton className="mt-2 h-11" />
        </Notice>
      ) : result ? (
        <Notice tone="success">{result.advice}</Notice>
      ) : null}

      <Section title={t('newCheckin')}>
        <form onSubmit={submit} className="space-y-5" noValidate>
          <div className="grid gap-1.5 text-sm">
            <label htmlFor="symptom-input" className="font-medium text-slate-700">{t('symptoms')}</label>
            {symptoms.length ? (
              <ul className="flex flex-wrap gap-2">
                {symptoms.map((s) => (
                  <li key={s} className="inline-flex items-center gap-1 rounded-full bg-slate-100 py-0.5 pl-3 pr-0.5 text-sm">
                    {s}
                    <button
                      type="button"
                      className="grid size-9 place-items-center rounded-full hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={t('removeSymptom', { symptom: s })}
                      onClick={() => setSymptoms(symptoms.filter((x) => x !== s))}
                    >
                      <X className="size-3.5" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="flex gap-2">
              <Input
                id="symptom-input"
                className="h-11"
                maxLength={100}
                aria-invalid={symptomError || undefined}
                aria-describedby={symptomError ? 'symptom-error' : 'symptom-hint'}
                placeholder={t('symptomPlaceholder')}
                value={symptom}
                onChange={(e) => setSymptom(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSymptom();
                  }
                }}
              />
              <Button type="button" variant="outline" size="lg" aria-label={t('addSymptom')} onClick={addSymptom}><Plus className="size-4" aria-hidden /> {tc('add')}</Button>
            </div>
            {symptomError ? (
              <span id="symptom-error" className="text-xs text-rose-700">{t('needOneSymptom')}</span>
            ) : (
              <span id="symptom-hint" className="text-xs text-muted-foreground">{t('symptomHint')}</span>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-slate-700">{t('howBad', { severity })}</span>
              <input type="range" className="h-11" min={0} max={10} value={severity} onChange={(e) => setSeverity(Number(e.target.value))} aria-valuetext={t('severityOutOf', { severity })} />
              <span className="flex justify-between text-xs text-muted-foreground" aria-hidden><span>{t('none')}</span><span>{t('worst')}</span></span>
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-slate-700">{t('since')}</span>
              <Input className="h-11" type="date" max={inBrowser ? localDate() : undefined} value={startedOn} onChange={(e) => setStartedOn(e.target.value)} />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-slate-700">{t('change')}</span>
              <select className="h-11 rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" value={trend} onChange={(e) => setTrend(e.target.value as SymptomTrend)}>
                {TRENDS.map((o) => <option key={o.value} value={o.value}>{t(o.label)}</option>)}
              </select>
            </label>
          </div>

          <fieldset className="space-y-2 text-sm">
            <legend className="font-medium text-slate-700">{t('warningQuestion')}</legend>
            {lang !== 'en' && signs?.length ? <p className="text-xs text-muted-foreground">{tc('onlyInEnglish')}</p> : null}
            <div className="grid gap-2 sm:grid-cols-2">
              {signs?.map((s) => (
                <label key={s.key} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
                  <input
                    type="checkbox"
                    className="size-4"
                    checked={warning.includes(s.key)}
                    onChange={(e) => setWarning(e.target.checked ? [...warning, s.key] : warning.filter((k) => k !== s.key))}
                  />
                  {s.label}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">{t('anythingElse')} <span className="font-normal text-muted-foreground">({tc('optional')})</span></span>
            <textarea className="min-h-20 rounded-lg border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>
          <Button type="submit" size="lg" disabled={add.isPending}>{add.isPending ? tc('saving') : t('saveCheckin')}</Button>
        </form>
      </Section>

      <Section title={t('earlier')}>
        {isLoading ? (
          <Loading rows={2} />
        ) : error && !checkins ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !checkins?.length ? (
          <Empty icon={Stethoscope}>{t('empty')}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {checkins.map((c) => (
              <li key={c.checkinId} className="py-3 first:pt-0 last:pb-0 text-sm">
                <p className="font-medium text-slate-900">{c.symptoms.join(', ')}</p>
                <p className="text-muted-foreground">
                  {[
                    formatDateTime(c.createdAt),
                    t('severityLine', { severity: c.severity }),
                    trendText(c.trend),
                    c.startedOn ? t('sinceDate', { date: formatDate(c.startedOn) }) : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {c.warningSigns.length ? <p className="mt-1 text-rose-700">{t('warningSigns', { signs: c.warningSigns.map((k) => signLabel[k] ?? k).join(', ') })}</p> : null}
                {c.notes ? <p className="mt-1 text-slate-600">{c.notes}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
