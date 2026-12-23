'use client';

import { useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Loading, PageHeader, Section, StatusBadge } from '@/components/dashboard/common';
import { field, runWith, when } from '@/components/clinical/shared';
import { useClinicalMutation, useMyInfoRequests } from '@/hooks/useClinical';
import { answerInfoRequest } from '@/lib/api/clinical';
import type { InfoRequest } from '@/types/clinical';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/careRecords';

// CL15: questions a doctor asked the patient. Answering lets the doctor carry on with the case.

export default function MyQuestionsPage() {
  const t = useT(text);
  const { data, isLoading, error, refetch } = useMyInfoRequests();
  const open = (data ?? []).filter((q) => q.open);
  const done = (data ?? []).filter((q) => !q.open);
  return (
    <div className="space-y-6">
      <PageHeader title={t('qTitle')} description={t('qDescription')} />
      {isLoading ? (
        <Loading rows={2} />
      ) : error ? (
        <Section title={t('qWaiting')}><ErrorState error={error} onRetry={() => refetch()} /></Section>
      ) : (
        <>
          <Section title={t('qWaiting')}>
            {!open.length ? <Empty icon={HelpCircle}>{t('qNone')}</Empty> : (
              <ul className="divide-y divide-border">{open.map((q) => <Question key={q.requestId} q={q} />)}</ul>
            )}
          </Section>
          {done.length ? (
            <Section title={t('qDone')}>
              <ul className="divide-y divide-border text-sm">
                {done.map((q) => (
                  <li key={q.requestId} className="space-y-1 py-3 first:pt-0 last:pb-0">
                    <p className="font-medium text-slate-900">{q.question}</p>
                    <p className="text-xs text-muted-foreground">{q.askedBy ?? t('yourDoctor')} · {when(q.askedAt)}</p>
                    {q.answer ? <p className="text-slate-700">{t('qYourAnswerAt', { date: when(q.answeredAt), answer: q.answer })}</p> : <StatusBadge value="closed" />}
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}
        </>
      )}
    </div>
  );
}

function Question({ q }: { q: InfoRequest }) {
  const t = useT(text);
  const [answer, setAnswer] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const send = useClinicalMutation((value: string) => answerInfoRequest(q.requestId, value));
  const inputId = `answer-${q.requestId}`;
  const errorId = `${inputId}-error`;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return setFieldError(t('qWriteAnswer'));
    setFieldError(null);
    await runWith(send.mutateAsync(answer.trim()), t('qSent'), () => setAnswer(''));
  };
  return (
    <li className="space-y-2 py-3 text-sm first:pt-0 last:pb-0">
      <p className="font-medium text-slate-900" id={`${inputId}-question`}>{q.question}</p>
      <p className="text-xs text-muted-foreground">{q.askedBy ?? t('yourDoctor')} · {when(q.askedAt)}</p>
      <form onSubmit={submit} className="space-y-2" noValidate>
        <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">{t('qYourAnswer')}</label>
        <textarea
          id={inputId}
          className={`${field} min-h-20`}
          value={answer}
          onChange={(e) => { setAnswer(e.target.value); if (fieldError) setFieldError(null); }}
          maxLength={2000}
          aria-invalid={!!fieldError}
          aria-describedby={fieldError ? errorId : `${inputId}-question`}
        />
        {fieldError ? <p id={errorId} role="alert" className="text-xs font-medium text-rose-700">{fieldError}</p> : null}
        <Button type="submit" className="h-11" disabled={send.isPending}>{send.isPending ? t('qSending') : t('qSend')}</Button>
      </form>
    </li>
  );
}
