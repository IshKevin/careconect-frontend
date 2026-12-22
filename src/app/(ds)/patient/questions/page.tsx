'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { field, runWith, when } from '@/components/clinical/shared';
import { useClinicalMutation, useMyInfoRequests } from '@/hooks/useClinical';
import { answerInfoRequest } from '@/lib/api/clinical';
import type { InfoRequest } from '@/types/clinical';

// CL15: questions a doctor asked the patient. Answering lets the doctor carry on with the case.

export default function MyQuestionsPage() {
  const { data, isLoading, error } = useMyInfoRequests();
  const open = (data ?? []).filter((q) => q.open);
  const done = (data ?? []).filter((q) => !q.open);
  return (
    <div className="space-y-6">
      <PageHeader title="Questions from your doctor" description="Your doctor needs these answers to continue your care." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      {isLoading ? (
        <Loading rows={2} />
      ) : (
        <>
          <Section title="Waiting for your answer">
            {!open.length ? <Empty icon={HelpCircle}>No questions are waiting.</Empty> : (
              <ul className="divide-y divide-border">{open.map((q) => <Question key={q.requestId} q={q} />)}</ul>
            )}
          </Section>
          {done.length ? (
            <Section title="Answered or closed">
              <ul className="divide-y divide-border text-sm">
                {done.map((q) => (
                  <li key={q.requestId} className="space-y-1 py-3 first:pt-0 last:pb-0">
                    <p className="font-medium text-slate-900">{q.question}</p>
                    <p className="text-xs text-muted-foreground">{q.askedBy ?? 'Your doctor'} · {when(q.askedAt)}</p>
                    {q.answer ? <p className="text-slate-700">Your answer ({when(q.answeredAt)}): {q.answer}</p> : <StatusBadge value="closed" />}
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
  const [answer, setAnswer] = useState('');
  const send = useClinicalMutation((text: string) => answerInfoRequest(q.requestId, text));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return toast.error('Write your answer');
    await runWith(send.mutateAsync(answer.trim()), 'Answer sent', () => setAnswer(''));
  };
  return (
    <li className="space-y-2 py-3 text-sm first:pt-0 last:pb-0">
      <p className="font-medium text-slate-900">{q.question}</p>
      <p className="text-xs text-muted-foreground">{q.askedBy ?? 'Your doctor'} · {when(q.askedAt)}</p>
      <form onSubmit={submit} className="space-y-2">
        <textarea className={`${field} min-h-20`} value={answer} onChange={(e) => setAnswer(e.target.value)} maxLength={2000} aria-label="Your answer" />
        <Button type="submit" size="sm" disabled={send.isPending}>Send answer</Button>
      </form>
    </li>
  );
}
