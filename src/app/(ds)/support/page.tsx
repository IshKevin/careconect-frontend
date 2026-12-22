'use client';

import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { LifeBuoy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { FIELD, run, when, words } from '@/components/platform/shared';
import { useAppConfig } from '@/hooks/useAppConfig';
import { useFeatures, useMyTickets, usePlatformMutation } from '@/hooks/usePlatform';
import * as PA from '@/lib/api/platform';
import { TICKET_CATEGORIES } from '@/types/platform';

// AD10: anyone signed in asks the IsanoMed team for help and follows the answer here.

const STATUS_TEXT: Record<string, string> = {
  open: 'Waiting for the team',
  in_progress: 'Being worked on',
  waiting_on_requester: 'Waiting for your answer',
  resolved: 'Resolved',
  closed: 'Closed',
};

export default function SupportPage() {
  const tickets = useMyTickets();
  const { isOn } = useFeatures();
  const { supportEmail } = useAppConfig();
  const [writing, setWriting] = useState(false);
  const canOpen = isOn('support_tickets');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & support"
        description="Ask the IsanoMed team about your account, appointments, payments or anything that is not working. For a medical emergency, use the emergency number, not this page."
        actions={canOpen && !writing ? <Button onClick={() => setWriting(true)}>New request</Button> : undefined}
      />
      {!canOpen ? <Notice>New requests are paused at the moment. Write to <a className="underline" href={`mailto:${supportEmail}`}>{supportEmail}</a> instead.</Notice> : null}
      {writing && canOpen ? <NewRequest onDone={() => setWriting(false)} /> : null}
      <Section flush title="My requests">
        {tickets.isLoading ? <div className="p-5"><Loading /></div> : tickets.error ? <div className="p-5"><Notice tone="error">{errorText(tickets.error)}</Notice></div> : !tickets.data?.length ? (
          <Empty icon={LifeBuoy}>You have not asked for help yet.</Empty>
        ) : (
          <DataTable>
            <thead><tr><th>#</th><th>Subject</th><th>Status</th><th>Updated</th><th><span className="sr-only">Open</span></th></tr></thead>
            <tbody>
              {tickets.data.map((t) => (
                <tr key={t.ticketId}>
                  <td className="tabular-nums">{t.number}</td>
                  <td className="font-medium text-slate-900">{t.subject}<div className="text-xs capitalize text-muted-foreground">{words(t.category)}</div></td>
                  <td><StatusBadge value={t.status} /><span className="ml-2 text-xs text-muted-foreground">{STATUS_TEXT[t.status]}</span></td>
                  <td className="whitespace-nowrap text-xs">{when(t.updatedAt)}</td>
                  <td className="text-right"><Button asChild size="sm" variant="outline"><Link href={`/support/${t.ticketId}`}>Open</Link></Button></td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}

function NewRequest({ onDone }: { onDone: () => void }) {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('account');
  const open = usePlatformMutation((b: { subject: string; description: string; category: string }) => PA.openTicket(b));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (subject.trim().length < 3) return toast.error('Write a short subject.');
    if (description.trim().length < 10) return toast.error('Tell us a little more (at least 10 characters).');
    const r = await run(open.mutateAsync({ subject: subject.trim(), description: description.trim(), category }), 'Sent. We will email you when the team replies.');
    if (r) onDone();
  };

  return (
    <Section title="New request" description="Do not include passwords or card numbers.">
      <form onSubmit={submit} className="space-y-3 text-sm">
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
          <label className="space-y-1"><span className="font-medium text-slate-700">Subject</span><Input value={subject} maxLength={200} onChange={(e) => setSubject(e.target.value)} /></label>
          <label className="space-y-1">
            <span className="font-medium text-slate-700">About</span>
            <select className={FIELD} value={category} onChange={(e) => setCategory(e.target.value)}>
              {TICKET_CATEGORIES.map((c) => <option key={c} value={c} className="capitalize">{words(c)}</option>)}
            </select>
          </label>
        </div>
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">How can we help?</span>
          <Textarea rows={5} maxLength={4000} value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onDone}>Cancel</Button>
          <Button type="submit" disabled={open.isPending}>{open.isPending ? 'Sending…' : 'Send'}</Button>
        </div>
      </form>
    </Section>
  );
}
