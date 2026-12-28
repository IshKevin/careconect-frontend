'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Check, ClipboardList, Send, Siren } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ErrorState, Hero, Loading, Notice, errorText } from '@/components/dashboard/common';
import { AiChip } from '@/components/ai/AiChip';
import { CallEmergencyButton } from '@/components/emergency/CallEmergency';
import { ResultBadge } from '@/components/patient/ScreeningBadges';
import { ScreeningReviewCard } from '@/components/patient/ScreeningReviewCard';
import { useAnswerScreeningProgramme, useScreeningProgramme } from '@/hooks/useScreening';
import type { PatientProgramme, ProgrammeQuestion, ProgrammeReading } from '@/lib/api/screening';
import { answersBody, checkAnswers, serverFieldMessages, toggleOption, twoValues, type AnswerState, type FieldError, type ReadingState } from '@/lib/screening';
import { cn } from '@/lib/utils';
import { formatDate } from '@/i18n/format';
import { useI18n, useT, type TFunction } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/screening';

// One health check-up programme: the questions and readings, then the engine's first result at once
// (normal / see a doctor / urgent, with the AI chip) and the doctor's review. Urgent results show the
// emergency call button; the server raised the emergency path when the triage rules said so.

type T = TFunction<typeof text.en>;
const inputClass =
  'h-11 w-full rounded-xl border border-input bg-card px-3 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-rose-500';

export default function ScreeningProgrammePage() {
  const t = useT(text);
  const { lang } = useI18n();
  const { programmeId } = useParams<{ programmeId: string }>();
  const programme = useScreeningProgramme(programmeId, lang);
  const p = programme.data;
  return (
    <div className="space-y-6">
      {programme.isLoading ? <Loading rows={3} /> : null}
      {programme.isError ? <ErrorState error={programme.error} onRetry={() => void programme.refetch()} /> : null}
      {p ? (
        <>
          <Hero
            icon={ClipboardList}
            eyebrow={t('period', { from: formatDate(p.startsOn, 'medium'), to: formatDate(p.endsOn, 'medium') })}
            title={p.title}
            description={p.description ?? undefined}
            actions={<Link href="/patient/screening" className="text-sm font-semibold text-white underline-offset-4 hover:underline">{t('backToCheckups')}</Link>}
          />
          {p.draft || p.notice ? <Notice tone="warning">{p.notice ?? t('draftNotice')}</Notice> : null}
          {p.enrolment?.status === 'completed' ? (
            <Result p={p} t={t} />
          ) : !p.eligible ? (
            <Notice tone="info">{t('notEligible')}</Notice>
          ) : !p.open ? (
            <Notice tone="info">{t('closedText')}</Notice>
          ) : (
            <AnswerForm p={p} lang={lang} />
          )}
        </>
      ) : null}
    </div>
  );
}

function Result({ p, t }: { p: PatientProgramme; t: T }) {
  const result = p.enrolment?.result;
  if (!result) return null;
  return (
    <>
      <section aria-labelledby="engine-result" className="space-y-3 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50/60 via-card to-brand-50/60 p-5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="engine-result" className="text-base font-semibold text-foreground">{t('resultTitle')}</h2>
          <ResultBadge level={result.level} className="text-sm" />
        </div>
        <p className="text-[15px] text-slate-800">{result.advice}</p>
        {result.reasons.length ? (
          <div>
            <p className="text-sm font-medium text-foreground">{t('resultWhy')}</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-slate-700">
              {result.reasons.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
        ) : null}
        {result.score != null ? <p className="text-sm text-muted-foreground">{t('resultScore', { score: result.score })}</p> : null}
        <AiChip />
      </section>
      {result.level === 'urgent' ? (
        <div role="alert" className="space-y-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
          <p className="font-semibold">{t('urgentTitle')}</p>
          <p className="text-sm">{t('urgentText')}</p>
          <div className="flex flex-wrap gap-2">
            <CallEmergencyButton className="h-11" />
            {result.emergencyCaseId ? (
              <Button asChild variant="outline" className="h-11">
                <Link href="/patient/emergency"><Siren aria-hidden /> {t('openEmergency')}</Link>
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
      {p.enrolment?.review ? <ScreeningReviewCard review={p.enrolment.review} /> : null}
    </>
  );
}

function AnswerForm({ p, lang }: { p: PatientProgramme; lang: 'en' | 'rw' | 'fr' }) {
  const t = useT(text);
  const answer = useAnswerScreeningProgramme(p.programmeId);
  const [answers, setAnswers] = useState<AnswerState>({});
  const [values, setValues] = useState<ReadingState>({});
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fieldError = (field: string) => {
    const e = errors.find((x) => x.field === field);
    return e ? t(e.key, e.vars) : null;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = checkAnswers(p.questions, p.readings, answers, values);
    setErrors(found);
    if (found.length) {
      setError(t('formFix'));
      return;
    }
    setError(null);
    try {
      await answer.mutateAsync({ body: answersBody(p, answers, values, lang), enrol: !p.enrolment });
    } catch (err) {
      const fields = serverFieldMessages(err);
      setError(fields.length ? fields.join(' ') : errorText(err));
    }
  };

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="space-y-5">
      <p className="text-sm text-muted-foreground">{t('formIntro')}</p>
      <section aria-labelledby="questions" className="space-y-5 rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-card)]">
        <h2 id="questions" className="text-base font-semibold text-foreground">{t('questions')}</h2>
        {p.questions.map((q) => (
          <Question key={q.id} q={q} value={answers[q.id]} error={fieldError(q.id)} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} />
        ))}
      </section>
      {p.readings.length ? (
        <section aria-labelledby="readings" className="space-y-4 rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-card)]">
          <div>
            <h2 id="readings" className="text-base font-semibold text-foreground">{t('readings')}</h2>
            <p className="text-xs text-muted-foreground">{t('readingsHint')}</p>
          </div>
          {p.readings.map((r) => (
            <Reading key={r.type} r={r} entry={values[r.type]} error={fieldError(`reading:${r.type}`)} onChange={(e) => setValues((v) => ({ ...v, [r.type]: e }))} />
          ))}
        </section>
      ) : null}
      <Notice tone="info">{t('engineNote')}</Notice>
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Button type="submit" className="h-11" disabled={answer.isPending}>
        <Send aria-hidden /> {answer.isPending ? t('sending') : t('send')}
      </Button>
      <p className="text-xs text-muted-foreground">{t('notEmergency')}</p>
    </form>
  );
}

function Question({ q, value, error, onChange }: { q: ProgrammeQuestion; value: string | string[] | undefined; error: string | null; onChange: (v: string | string[]) => void }) {
  const t = useT(text);
  const errId = `${q.id}-error`;
  if (q.type === 'number') {
    return (
      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-foreground">{q.unit ? `${q.text} (${q.unit})` : q.text}</span>
        <input
          inputMode="decimal"
          className={cn(inputClass, 'max-w-48')}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errId : undefined}
        />
        {q.min != null && q.max != null && !error ? <span className="block text-xs text-muted-foreground">{t('between', { min: q.min, max: q.max })}</span> : null}
        {error ? <span id={errId} className="block text-xs font-medium text-rose-700">{error}</span> : null}
      </label>
    );
  }
  const selected = Array.isArray(value) ? value : typeof value === 'string' ? [value] : [];
  return (
    <fieldset className="space-y-2" aria-describedby={error ? errId : undefined}>
      <legend className="text-sm font-medium text-foreground">{q.text}</legend>
      {q.type === 'multi' ? <p className="text-xs text-muted-foreground">{t('pickAll')}</p> : null}
      <div className="flex flex-wrap gap-2">
        {(q.options ?? []).map((o) => {
          const on = selected.includes(o.id);
          return (
            <button
              key={o.id}
              type="button"
              role={q.type === 'multi' ? 'checkbox' : 'radio'}
              aria-checked={on}
              onClick={() => onChange(q.type === 'multi' ? toggleOption(q, selected, o.id) : o.id)}
              className={cn(
                'inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                on ? 'border-brand-600 bg-brand-600 font-semibold text-white' : 'border-border bg-card text-foreground hover:bg-muted',
              )}
            >
              {on ? <Check className="size-4" aria-hidden /> : null}
              {o.text}
            </button>
          );
        })}
      </div>
      {error ? <p id={errId} className="text-xs font-medium text-rose-700">{error}</p> : null}
    </fieldset>
  );
}

function Reading({ r, entry, error, onChange }: { r: ProgrammeReading; entry: ReadingState[string] | undefined; error: string | null; onChange: (e: ReadingState[string]) => void }) {
  const t = useT(text);
  const e = entry ?? { value: '', value2: '', unit: r.units?.[0] ?? '' };
  const errId = `reading-${r.type}-error`;
  const described = error ? errId : undefined;
  return (
    <fieldset className="space-y-2 rounded-xl bg-muted/40 p-4">
      <legend className="text-sm font-medium text-foreground">
        {r.label} {r.required ? null : <span className="font-normal text-muted-foreground">{t('optional')}</span>}
      </legend>
      {twoValues(r.type) ? (
        <div className="grid max-w-md grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">{t('top')}</span>
            <input inputMode="numeric" className={inputClass} value={e.value} onChange={(ev) => onChange({ ...e, value: ev.target.value })} aria-invalid={Boolean(error)} aria-describedby={described} />
          </label>
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">{t('bottom')}</span>
            <input inputMode="numeric" className={inputClass} value={e.value2} onChange={(ev) => onChange({ ...e, value2: ev.target.value })} aria-invalid={Boolean(error)} aria-describedby={described} />
          </label>
        </div>
      ) : (
        <label className="block max-w-xs space-y-1">
          <span className="text-xs text-muted-foreground">{e.unit ? t('valueIn', { unit: e.unit }) : t('value')}</span>
          <input inputMode="decimal" className={inputClass} value={e.value} onChange={(ev) => onChange({ ...e, value: ev.target.value })} aria-invalid={Boolean(error)} aria-describedby={described} />
        </label>
      )}
      {(r.units?.length ?? 0) > 1 ? (
        <label className="block max-w-xs space-y-1">
          <span className="text-xs text-muted-foreground">{t('unit')}</span>
          <select className={inputClass} value={e.unit} onChange={(ev) => onChange({ ...e, unit: ev.target.value })}>
            {r.units!.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
        </label>
      ) : null}
      {error ? <p id={errId} className="text-xs font-medium text-rose-700">{error}</p> : null}
    </fieldset>
  );
}
