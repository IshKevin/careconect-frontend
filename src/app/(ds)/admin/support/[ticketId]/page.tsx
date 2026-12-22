'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/textarea';
import { Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { FIELD, Facts, run, when, words } from '@/components/platform/shared';
import { useAuthHooks } from '@/hooks/useAuth';
import { usePlatformAdmins, usePlatformMutation, useTicketDetail } from '@/hooks/usePlatform';
import * as PA from '@/lib/api/platform';
import { TICKET_PRIORITIES, type TicketPriority } from '@/types/platform';

// AD10: one support request. Replies reach the person by email (a notice, not the text); notes stay with support.

export default function SupportTicketPage() {
  const { ticketId } = useParams<{ ticketId: string }>();
  const { user } = useAuthHooks();
  const { data: t, isLoading, error } = useTicketDetail(ticketId);
  const admins = usePlatformAdmins();
  const assign = usePlatformMutation((ownerUserId: string) => PA.assignTicket(ticketId, ownerUserId));
  const priority = usePlatformMutation((p: TicketPriority) => PA.setTicketPriority(ticketId, p));
  const message = usePlatformMutation((b: { message: string; internal?: boolean; waitForRequester?: boolean }) => PA.supportMessage(ticketId, b));
  const resolve = usePlatformMutation((b: { outcome: string; close?: boolean }) => PA.resolveTicket(ticketId, b));
  const [text, setText] = useState('');
  const [internal, setInternal] = useState(false);
  const [wait, setWait] = useState(false);
  const [outcome, setOutcome] = useState('');

  if (isLoading) return <Loading rows={5} />;
  if (error || !t) return <Notice tone="error">{errorText(error, 'This request could not be loaded.')}</Notice>;
  const closed = t.status === 'closed';

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const r = await run(message.mutateAsync({ message: text.trim(), internal, waitForRequester: !internal && wait }), internal ? 'Note added' : 'Reply sent');
    if (r) { setText(''); setWait(false); }
  };
  const finish = async (close: boolean) => {
    if (outcome.trim().length < 3) return toast.error('Write the outcome for the person first.');
    const r = await run(resolve.mutateAsync({ outcome: outcome.trim(), close }), close ? 'Closed' : 'Resolved');
    if (r) setOutcome('');
  };

  return (
    <div className="space-y-6">
      <Link href="/admin/support" className="text-xs text-muted-foreground hover:underline">← Support requests</Link>
      <PageHeader title={`#${t.number} ${t.subject}`} description={<span className="capitalize">{words(t.category)}</span>} actions={<StatusBadge value={t.status} />} />

      <Section title="Request">
        <Facts rows={[
          ['From', <>{t.requester.name || t.requester.email} <span className="text-xs capitalize text-muted-foreground">({words(t.requester.userType)})</span><div className="text-xs text-muted-foreground">{t.requester.email}</div></>],
          ['Opened', when(t.createdAt)],
          ['Owner', t.owner?.name ?? 'Nobody yet'],
          ['Outcome', t.outcome ?? '—'],
        ]} />
        <p className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm ring-1 ring-border">{t.description}</p>
      </Section>

      {!closed ? (
        <Section title="Handle">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span className="font-medium text-slate-700">Owner</span>
              <select className={FIELD} value={t.owner?.userId ?? ''} disabled={assign.isPending} onChange={(e) => e.target.value && run(assign.mutateAsync(e.target.value), 'Owner set')}>
                <option value="">{admins.isLoading ? 'Loading…' : 'Choose an admin'}</option>
                {(admins.data ?? []).map((a) => <option key={a.userId} value={a.userId}>{a.name}{a.userId === user?.userId ? ' (me)' : ''}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-sm">
              <span className="font-medium text-slate-700">Priority</span>
              <select className={FIELD} value={t.priority} disabled={priority.isPending} onChange={(e) => run(priority.mutateAsync(e.target.value as TicketPriority), 'Priority changed')}>
                {TICKET_PRIORITIES.map((p) => <option key={p} value={p} className="capitalize">{p}</option>)}
              </select>
            </label>
          </div>
        </Section>
      ) : null}

      <Section title="Conversation">
        <ol className="space-y-3">
          {t.events.map((e, i) => (
            <li key={e.eventId ?? i} className={`rounded-lg p-3 text-sm ring-1 ${e.visibility === 'internal' ? 'bg-amber-50 ring-amber-200' : 'bg-card ring-border'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{e.actorName || 'Someone'} · {words(e.kind)}{e.visibility === 'internal' ? ' · note for support only' : ''}</span>
                <span>{when(e.createdAt)}</span>
              </div>
              {e.toStatus ? <p className="mt-1 text-xs">Status: {words(e.fromStatus) || '—'} → {words(e.toStatus)}</p> : null}
              {e.message ? <p className="mt-1 whitespace-pre-wrap">{e.message}</p> : null}
            </li>
          ))}
        </ol>
        {!closed ? (
          <form onSubmit={send} className="mt-4 space-y-2 text-sm">
            <Textarea rows={3} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} placeholder={internal ? 'A note other admins can see' : 'Your reply to the person'} />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2"><input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} /> Note for support only</label>
                {!internal ? <label className="flex items-center gap-2"><input type="checkbox" checked={wait} onChange={(e) => setWait(e.target.checked)} /> Waiting for their answer</label> : null}
              </div>
              <Button type="submit" size="sm" disabled={message.isPending || !text.trim()}>{internal ? 'Add note' : 'Send reply'}</Button>
            </div>
          </form>
        ) : <Notice className="mt-4">This request is closed.</Notice>}
      </Section>

      {!closed ? (
        <Section title="Resolve" description="The outcome is shown to the person. They can reply to reopen a resolved request; a closed request cannot be reopened.">
          {!t.owner ? <Notice tone="warning" className="mb-3">Choose an owner before resolving.</Notice> : null}
          <Textarea rows={2} maxLength={2000} value={outcome} onChange={(e) => setOutcome(e.target.value)} placeholder="What was done" />
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <Button size="sm" variant="outline" disabled={resolve.isPending || !t.owner} onClick={() => finish(true)}>Resolve and close</Button>
            <Button size="sm" disabled={resolve.isPending || !t.owner} onClick={() => finish(false)}>Resolve</Button>
          </div>
        </Section>
      ) : null}
    </div>
  );
}
