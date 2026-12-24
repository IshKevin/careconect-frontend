'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { CheckCircle2, Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ErrorState, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useAnswerIntake, useCancelIntake, useIntake, useSubmitIntake } from '@/hooks/useIntake';
import type { IntakeAnswerValue, IntakeQuestion } from '@/types/intake';
import { useI18n, useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import text from '@/i18n/messages/intake';
import aiText from '@/i18n/messages/aiHub';
import { AiChip } from '@/components/ai/AiChip';

// One screen per step. The server decides the next step, checks emergency answers first, and
// keeps the questions to the approved list. Questions, options and emergency advice are approved
// clinical content: they are shown as written (in English until a reviewed translation exists).

export default function IntakePage() {
  const t = useT(text);
  const tc = useT(common);
  const ta = useT(aiText);
  const { lang } = useI18n();
  const { intakeId } = useParams<{ intakeId: string }>();
  const { data: intake, isLoading, error, refetch } = useIntake(intakeId);
  const answer = useAnswerIntake();
  const submit = useSubmitIntake();
  const cancel = useCancelIntake();
  const [values, setValues] = useState<Record<string, IntakeAnswerValue>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const stepKey = intake?.questions.map((q) => q.id).join(',') ?? '';

  // A new step starts with empty answers.
  useEffect(() => {
    setValues({});
    setFieldErrors({});
  }, [stepKey]);

  if (isLoading) return <Loading rows={4} />;
  if (error || !intake) {
    return (
      <div className="space-y-4">
        <ErrorState message={errorText(error, t('errLoadIntake'))} onRetry={() => refetch()} />
        <p className="text-center text-sm"><Link href="/patient/intake" className="inline-flex min-h-11 items-center underline">{t('backToAll')}</Link></p>
      </div>
    );
  }

  const busy = answer.isPending || submit.isPending || cancel.isPending;

  const onContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    const missing = intake.questions.filter((q) => q.required && isEmpty(values[q.id]));
    if (missing.length) {
      setFieldErrors(Object.fromEntries(missing.map((q) => [q.id, t('answerThis')])));
      return;
    }
    try {
      await answer.mutateAsync({ id: intake.intakeId, answers: values });
    } catch (err) {
      const details = (err as { response?: { data?: { error?: { details?: { field: string; message: string }[] } } } }).response?.data?.error?.details;
      if (Array.isArray(details) && details.length) setFieldErrors(Object.fromEntries(details.map((d) => [d.field, d.message])));
      else toast.error(errorText(err));
    }
  };

  const onSubmit = async () => {
    try {
      await submit.mutateAsync(intake.intakeId);
      toast.success(t('sentToDoctor'));
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const onCancel = async () => {
    if (!window.confirm(t('confirmStop'))) return;
    try {
      await cancel.mutateAsync(intake.intakeId);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={<span className="line-clamp-2">“{intake.concern}”</span>}
        actions={<StatusBadge value={intake.status} />}
      />

      {intake.emergency ? (
        <Notice tone="error">
          <p className="text-base font-semibold">{t('mayBeEmergency')}</p>
          <p className="mt-1" lang="en">{intake.emergency.advice}</p>
          <Button asChild variant="destructive" className="mt-3 h-11"><a href={`tel:${intake.emergency.phone}`}><Phone className="size-4" aria-hidden /> {t('callNumber', { number: intake.emergency.phone })}</a></Button>
        </Notice>
      ) : null}

      {intake.contentNotice && intake.status === 'in_progress' ? <Notice tone="warning">{intake.contentNotice}</Notice> : null}

      {lang !== 'en' && (intake.emergency || intake.questions.length > 0 || intake.answers.length > 0) ? (
        <p className="text-xs text-muted-foreground">{tc('onlyInEnglish')}</p>
      ) : null}

      {intake.status === 'in_progress' && intake.questions.length > 0 ? (
        <Section title={intake.stage === 'optional' ? t('moreQuestions') : t('question')} description={intake.stage === 'optional' ? t('optionalHint') : undefined}>
          {intake.aiAssisted && intake.stage === 'optional' ? (
            <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl bg-violet-50/60 px-3 py-2 text-xs text-muted-foreground">
              <AiChip /> <span>{ta('aiQuestionsNote')}</span>
            </div>
          ) : null}
          {intake.note ? <Notice tone="warning" className="mb-4">{intake.note}</Notice> : null}
          <form onSubmit={onContinue} className="space-y-6">
            {intake.questions.map((q) => (
              <QuestionField
                key={q.id}
                question={q}
                value={values[q.id]}
                error={fieldErrors[q.id]}
                onChange={(v) => {
                  setValues((prev) => ({ ...prev, [q.id]: v }));
                  setFieldErrors((prev) => ({ ...prev, [q.id]: '' }));
                }}
              />
            ))}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" className="h-11" disabled={busy}>{answer.isPending ? tc('saving') : tc('continue')}</Button>
              <Button type="button" variant="outline" className="h-11" onClick={onCancel} disabled={busy}>{t('stop')}</Button>
            </div>
          </form>
        </Section>
      ) : null}

      {intake.status === 'in_progress' && intake.stage === 'review' ? (
        <Section title={t('checkAnswers')} description={t('checkAnswersHint')}>
          <Answers answers={intake.answers} />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button className="h-11" onClick={onSubmit} disabled={busy}>{submit.isPending ? t('sending') : t('sendToDoctor')}</Button>
            <Button variant="outline" className="h-11" onClick={onCancel} disabled={busy}>{t('stop')}</Button>
          </div>
        </Section>
      ) : null}

      {intake.status === 'submitted' ? (
        <Section title={t('sentTitle')}>
          <p className="flex items-center gap-2 text-sm text-emerald-700"><CheckCircle2 className="size-4" aria-hidden /> {t('doctorWillSee')}</p>
          <p className="mt-2 text-sm text-muted-foreground">{t('noAppointmentYet')} {t('ifWorse')}</p>
          {intake.aiAssisted ? (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><AiChip /> <span>{ta('aiIntakeNote')}</span></div>
          ) : null}
          <Button asChild variant="outline" className="mt-3 h-11"><Link href="/patient/search">{t('findDoctor')}</Link></Button>
          <div className="mt-4"><Answers answers={intake.answers} /></div>
        </Section>
      ) : null}

      {intake.status === 'emergency' || intake.status === 'cancelled' ? (
        intake.answers.length ? <Section title={t('yourAnswers')}><Answers answers={intake.answers} /></Section> : null
      ) : null}

      <p className="text-sm"><Link href="/patient/intake" className="inline-flex min-h-11 items-center underline">{t('backToAll')}</Link></p>
    </div>
  );
}

const isEmpty = (v: IntakeAnswerValue | undefined) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);

function Answers({ answers }: { answers: { questionId: string; questionText: string; answerText: string }[] }) {
  return (
    <dl className="divide-y divide-border text-sm">
      {answers.map((a) => (
        <div key={a.questionId} className="grid gap-1 py-2 sm:grid-cols-2">
          <dt className="text-muted-foreground">{a.questionText}</dt>
          <dd className="font-medium text-slate-900">{a.answerText}</dd>
        </div>
      ))}
    </dl>
  );
}

function QuestionField({ question: q, value, error, onChange }: { question: IntakeQuestion; value: IntakeAnswerValue | undefined; error?: string; onChange: (v: IntakeAnswerValue) => void }) {
  const t = useT(text);
  const id = `q-${q.id}`;
  const errorId = `${id}-error`;
  const label = (
    <span className="font-medium text-slate-800">
      {q.text} {!q.required ? <span className="font-normal text-muted-foreground">{t('optional')}</span> : null}
    </span>
  );
  const errorLine = error ? <p id={errorId} className="text-xs font-medium text-rose-700" role="alert">{error}</p> : null;

  if (q.type === 'single' || q.type === 'multi') {
    const selected = q.type === 'multi' ? ((value as string[]) ?? []) : value;
    const toggle = (optionId: string, exclusive: boolean) => {
      if (q.type === 'single') return onChange(optionId);
      const list = (value as string[]) ?? [];
      if (list.includes(optionId)) return onChange(list.filter((x) => x !== optionId));
      // An exclusive option such as "None of these" replaces the rest, and the rest replace it.
      if (exclusive) return onChange([optionId]);
      const exclusiveIds = q.options.filter((o) => o.exclusive).map((o) => o.id);
      onChange([...list.filter((x) => !exclusiveIds.includes(x)), optionId]);
    };
    return (
      <fieldset className="space-y-2 text-sm" aria-invalid={!!error} aria-describedby={error ? errorId : undefined}>
        <legend>{label}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {q.options.map((o) => {
            const checked = q.type === 'multi' ? (selected as string[]).includes(o.id) : selected === o.id;
            return (
              <label key={o.id} className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 focus-within:ring-2 focus-within:ring-ring ${checked ? 'border-primary bg-primary/5' : 'border-border'}`}>
                <input type={q.type === 'multi' ? 'checkbox' : 'radio'} name={id} className="size-4" checked={checked} onChange={() => toggle(o.id, o.exclusive)} />
                {o.text}
              </label>
            );
          })}
        </div>
        {errorLine}
      </fieldset>
    );
  }

  if (q.type === 'scale') {
    const min = q.min ?? 0;
    const max = q.max ?? 10;
    return (
      <fieldset className="space-y-2 text-sm" aria-invalid={!!error} aria-describedby={error ? errorId : undefined}>
        <legend>{label}</legend>
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={value === n}
              onClick={() => onChange(n)}
              className={`size-11 rounded-lg border text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${value === n ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:bg-slate-50'}`}
            >
              {n}
            </button>
          ))}
        </div>
        <p className="flex justify-between text-xs text-muted-foreground" style={{ maxWidth: `${(max - min + 1) * 3.125}rem` }}><span>{t('scaleNone')}</span><span>{t('scaleWorst')}</span></p>
        {errorLine}
      </fieldset>
    );
  }

  return (
    <label className="grid gap-1.5 text-sm" htmlFor={id}>
      {label}
      <textarea
        id={id}
        className="min-h-20 rounded-lg border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        maxLength={q.maxLength ?? 1000}
        value={(value as string) ?? ''}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
      />
      {errorLine}
    </label>
  );
}
