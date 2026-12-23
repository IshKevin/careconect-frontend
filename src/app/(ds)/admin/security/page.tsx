'use client';

import { useState } from 'react';
import { RefreshCcw, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { run, when } from '@/components/platform/shared';
import { usePlatformMutation, useSecurityEvents } from '@/hooks/usePlatform';
import * as PA from '@/lib/api/platform';
import type { SecurityEvent } from '@/types/platform';

// IN09: suspicious sign-in and access patterns found in the audit log. Admins are alerted when one
// starts; it stays open here until an admin says what was done.

const KIND: Record<string, string> = {
  password_guessing: 'Password guessing',
  many_lockouts: 'Many accounts locked',
  repeated_access_denied: 'Repeated refused access',
  bulk_record_access: 'Many patient records opened',
};

function AcknowledgeDialog({ event, onClose }: { event: SecurityEvent | null; onClose: () => void }) {
  const ack = usePlatformMutation((a: { eventId: string; note: string }) => PA.acknowledgeSecurityEvent(a.eventId, a.note));
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setNote('');
    setError(null);
    onClose();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;
    if (note.trim().length < 3) return setError('Say what you found or did.');
    setError(null);
    try {
      await ack.mutateAsync({ eventId: event.eventId, note: note.trim() });
      close();
    } catch (err) {
      setError(errorText(err, 'This could not be saved.'));
    }
  };

  return (
    <Dialog open={!!event} onOpenChange={(open) => (!open ? close() : undefined)}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Mark as reviewed</DialogTitle>
            <DialogDescription>Record what you found or did. The note is kept with the event.</DialogDescription>
          </DialogHeader>
          {event ? <p className="text-sm text-slate-700">{KIND[event.kind] ?? event.kind}: {event.detail}</p> : null}
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-slate-900">What you found or did</span>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={3} placeholder="For example: checked with the clinic; the doctor was reviewing a ward list." required />
          </label>
          {error ? <Notice tone="error">{error}</Notice> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={close}>Cancel</Button>
            <Button type="submit" disabled={ack.isPending || note.trim().length < 3}>{ack.isPending ? 'Saving…' : 'Save'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function EventTable({ events, onReview }: { events: SecurityEvent[]; onReview?: (e: SecurityEvent) => void }) {
  return (
    <DataTable>
      <thead>
        <tr><th>First seen</th><th>Pattern</th><th>Severity</th><th>Detail</th><th>Source</th><th className="text-right">Times seen</th><th>{onReview ? 'Action' : 'Review note'}</th></tr>
      </thead>
      <tbody>
        {events.map((e) => (
          <tr key={e.eventId}>
            <td className="whitespace-nowrap text-xs">{when(e.firstSeenAt)}<div className="text-muted-foreground">last {when(e.lastSeenAt)}</div></td>
            <td className="font-medium text-slate-900">{KIND[e.kind] ?? e.kind}</td>
            <td><StatusBadge value={e.severity} /></td>
            <td className="text-sm">{e.detail}</td>
            <td className="text-xs">{e.ipAddress ? `Address ${e.ipAddress}` : e.userId ? 'One account (see audit log)' : 'All accounts'}</td>
            <td className="text-right tabular-nums">{e.observations}</td>
            <td className="text-sm">
              {onReview ? (
                <Button size="sm" variant="outline" onClick={() => onReview(e)}>Mark as reviewed</Button>
              ) : (
                <span>{e.note}<span className="block text-xs text-muted-foreground">{when(e.acknowledgedAt)}</span></span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

export default function SecurityEventsPage() {
  const open = useSecurityEvents('open');
  const [showPast, setShowPast] = useState(false);
  const past = useSecurityEvents(showPast ? 'acknowledged' : undefined);
  const check = usePlatformMutation(() => PA.runSecurityChecks());
  const [reviewing, setReviewing] = useState<SecurityEvent | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security events"
        description="Suspicious sign-in and access patterns found in the audit log. Admins get an alert when one starts. Use the audit log to see who and what was involved."
        actions={
          <>
            <Button variant="outline" onClick={() => open.refetch()} disabled={open.isFetching}><RefreshCcw className={open.isFetching ? 'animate-spin' : ''} /> Refresh</Button>
            <Button disabled={check.isPending} onClick={async () => {
              const r = await run(check.mutateAsync(undefined), 'Check finished');
              if (r) await open.refetch();
            }}>Check now</Button>
          </>
        }
      />
      <Section flush title="Needs review">
        {open.isLoading ? <div className="p-5"><Loading rows={3} /></div> : open.error || !open.data ? <Notice tone="error">{errorText(open.error, 'Security events could not be loaded.')}</Notice> : !open.data.events.length ? (
          <Empty icon={ShieldCheck}>Nothing needs review.</Empty>
        ) : <EventTable events={open.data.events} onReview={setReviewing} />}
      </Section>
      <Section flush title="Reviewed" action={<Button size="sm" variant="outline" onClick={() => setShowPast((v) => !v)}>{showPast ? 'Hide' : 'Show'}</Button>}>
        {!showPast ? null : past.isLoading ? <div className="p-5"><Loading rows={2} /></div> : !past.data?.events.length ? <Empty>Nothing reviewed yet.</Empty> : <EventTable events={past.data.events} />}
      </Section>
      {open.data ? (
        <p className="text-xs text-muted-foreground">
          Current thresholds (draft, to be agreed with the security owner): {Object.entries(open.data.thresholds).map(([k, v]) => `${k} ${v}`).join(', ')}.
        </p>
      ) : null}
      <AcknowledgeDialog event={reviewing} onClose={() => setReviewing(null)} />
    </div>
  );
}
