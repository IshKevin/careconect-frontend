'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/textarea';
import { ErrorState, Loading, Notice, PageHeader, Section, StatusBadge } from '@/components/dashboard/common';
import { TICKET_CATEGORY_TEXT, run, when, words } from '@/components/platform/shared';
import { useMyTicket, usePlatformMutation } from '@/hooks/usePlatform';
import * as PA from '@/lib/api/platform';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/support';

// AD10: one of my support requests, with the team's replies.

export default function MySupportRequestPage() {
  const t = useT(text);
  const { ticketId } = useParams<{ ticketId: string }>();
  const { data: ticket, isLoading, error, refetch } = useMyTicket(ticketId);
  const reply = usePlatformMutation((message: string) => PA.replyToMyTicket(ticketId, message));
  const [message, setMessage] = useState('');

  const back = (
    <Link href="/support" className="inline-flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-slate-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <ArrowLeft className="size-4" aria-hidden /> {t('backToSupport')}
    </Link>
  );

  if (isLoading) return <Loading rows={4} />;
  if (error || !ticket) {
    return (
      <div className="space-y-4">
        {back}
        <ErrorState error={error} message={error ? undefined : t('requestLoadFailed')} onRetry={() => refetch()} />
      </div>
    );
  }

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const r = await run(reply.mutateAsync(message.trim()), t('replySent'));
    if (r) setMessage('');
  };

  const category = TICKET_CATEGORY_TEXT[ticket.category] ? t(TICKET_CATEGORY_TEXT[ticket.category]) : words(ticket.category);

  return (
    <div className="space-y-6">
      {back}
      <PageHeader
        title={t('requestTitle', { number: ticket.number, subject: ticket.subject })}
        description={t('openedOn', { category, date: when(ticket.createdAt) })}
        actions={<StatusBadge value={ticket.status} />}
      />
      {ticket.status === 'waiting_on_requester' ? <Notice tone="warning">{t('waitingForYou')}</Notice> : null}
      {ticket.outcome && (ticket.status === 'resolved' || ticket.status === 'closed') ? (
        <Notice tone="success">
          <strong>{t('outcome')}</strong> {ticket.outcome}
          {ticket.status === 'resolved' ? <span className="mt-1 block">{t('notSorted')}</span> : null}
        </Notice>
      ) : null}
      <Section title={t('conversation')}>
        <div className="mb-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm ring-1 ring-border">{ticket.description}</div>
        <ol className="space-y-3">
          {ticket.events.filter((e) => e.message).map((e, i) => (
            <li key={i} className={`rounded-lg p-3 text-sm ring-1 ${e.fromSupport ? 'bg-brand-50 ring-brand-100' : 'bg-card ring-border'}`}>
              <div className="flex justify-between gap-2 text-xs text-muted-foreground">
                <span>{e.fromSupport ? t('fromSupport') : t('fromYou')}</span>
                <span>{when(e.at)}</span>
              </div>
              <p className="mt-1 whitespace-pre-wrap">{e.message}</p>
            </li>
          ))}
        </ol>
        {ticket.status !== 'closed' ? (
          <form onSubmit={send} className="mt-4 space-y-2">
            <label htmlFor="ticket-reply" className="sr-only">{t('yourReply')}</label>
            <Textarea id="ticket-reply" rows={3} maxLength={4000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t('yourReply')} />
            <div className="flex justify-end">
              <Button type="submit" className="h-11" disabled={reply.isPending || !message.trim()}>{t('sendReply')}</Button>
            </div>
          </form>
        ) : (
          <Notice className="mt-4">{t('closedNotice')}</Notice>
        )}
      </Section>
    </div>
  );
}
