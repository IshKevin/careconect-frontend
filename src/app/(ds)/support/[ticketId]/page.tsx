'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/textarea';
import { Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { run, when, words } from '@/components/platform/shared';
import { useMyTicket, usePlatformMutation } from '@/hooks/usePlatform';
import * as PA from '@/lib/api/platform';

// AD10: one of my support requests, with the team's replies.

export default function MySupportRequestPage() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const { data: t, isLoading, error } = useMyTicket(ticketId);
  const reply = usePlatformMutation((message: string) => PA.replyToMyTicket(ticketId, message));
  const [text, setText] = useState('');

  if (isLoading) return <Loading rows={4} />;
  if (error || !t) return <Notice tone="error">{errorText(error, 'This request could not be loaded.')}</Notice>;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const r = await run(reply.mutateAsync(text.trim()), 'Reply sent');
    if (r) setText('');
  };

  return (
    <div className="space-y-6">
      <Link href="/support" className="text-xs text-muted-foreground hover:underline">← Help & support</Link>
      <PageHeader title={`#${t.number} ${t.subject}`} description={<span className="capitalize">{words(t.category)} · opened {when(t.createdAt)}</span>} actions={<StatusBadge value={t.status} />} />
      {t.status === 'waiting_on_requester' ? <Notice tone="warning">The team is waiting for your answer.</Notice> : null}
      {t.outcome && (t.status === 'resolved' || t.status === 'closed') ? (
        <Notice tone="success"><strong>Outcome:</strong> {t.outcome}{t.status === 'resolved' ? ' Not sorted? Reply below and the request opens again.' : ''}</Notice>
      ) : null}
      <Section title="Conversation">
        <div className="mb-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm ring-1 ring-border">{t.description}</div>
        <ol className="space-y-3">
          {t.events.filter((e) => e.message).map((e, i) => (
            <li key={i} className={`rounded-lg p-3 text-sm ring-1 ${e.fromSupport ? 'bg-brand-50 ring-brand-100' : 'bg-card ring-border'}`}>
              <div className="flex justify-between gap-2 text-xs text-muted-foreground"><span>{e.fromSupport ? 'IsanoMed support' : 'You'}</span><span>{when(e.at)}</span></div>
              <p className="mt-1 whitespace-pre-wrap">{e.message}</p>
            </li>
          ))}
        </ol>
        {t.status !== 'closed' ? (
          <form onSubmit={send} className="mt-4 space-y-2">
            <Textarea rows={3} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Your reply" />
            <div className="flex justify-end"><Button type="submit" size="sm" disabled={reply.isPending || !text.trim()}>Send reply</Button></div>
          </form>
        ) : <Notice className="mt-4">This request is closed. Open a new one if you still need help.</Notice>}
      </Section>
    </div>
  );
}
