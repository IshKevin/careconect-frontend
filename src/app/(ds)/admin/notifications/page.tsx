'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { BellDot, CheckCircle2, Clock, RefreshCcw, TriangleAlert, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatCard, StatusBadge, errorText } from '@/components/dashboard/common';
import { FIELD, when, words } from '@/components/platform/shared';
import { CHANNEL_SHORT, UrgentTag } from '@/components/notifications/shared';
import { useAcknowledgeDelivery, useDeliveries, useDeliverySummary, useRetryDelivery } from '@/hooks/useNotifications';
import {
  DELIVERY_STATUSES,
  NOTIFICATION_CHANNELS,
  type Delivery,
  type DeliveryFilters,
  type DeliveryStatus,
  type DeliverySummary,
  type NotificationChannel,
} from '@/types/notifications';

// NT06: are messages reaching people? Failed messages stay here until an admin retries them or
// records what was done instead. Addresses arrive already masked from the server.

const STATUS_TEXT: Record<string, string> = {
  queued: 'Waiting to send',
  sending: 'Sending',
  accepted: 'Sent',
  delivered: 'Delivered',
  failed: 'Failed',
  skipped: 'Not sent',
  cancelled: 'Cancelled',
};

const PROVIDER_TEXT: Record<string, string> = {
  none: 'Not set up',
  log: 'Test mode: only recorded, not sent',
  africastalking: "Africa's Talking",
  expo: 'Expo',
};

function ProviderState({ summary }: { summary: DeliverySummary }) {
  const rows: [string, string, boolean][] = [
    ['Email', summary.providers.email ? 'Set up' : 'Not set up', summary.providers.email],
    ['Text messages (SMS)', PROVIDER_TEXT[summary.providers.sms] ?? summary.providers.sms, summary.providers.sms !== 'none' && summary.providers.sms !== 'log'],
    ['Phone alerts', PROVIDER_TEXT[summary.providers.push] ?? summary.providers.push, summary.providers.push !== 'none'],
  ];
  return (
    <ul className="space-y-2 text-sm">
      {rows.map(([label, text, ok]) => (
        <li key={label} className="flex items-center justify-between gap-3">
          <span className="text-slate-700">{label}</span>
          <span className="flex items-center gap-1.5 text-slate-900">
            {ok ? <CheckCircle2 className="size-4 text-emerald-600" aria-hidden /> : <XCircle className="size-4 text-slate-400" aria-hidden />}
            {text}
          </span>
        </li>
      ))}
      <li className="pt-1 text-xs text-muted-foreground">
        {summary.worker.intervalSeconds > 0 ? `Retries run every ${summary.worker.intervalSeconds} s.` : 'Automatic retries are switched off on this server.'}
      </li>
    </ul>
  );
}

function Last24Hours({ summary }: { summary: DeliverySummary }) {
  const shown = DELIVERY_STATUSES.filter((s) => NOTIFICATION_CHANNELS.some((ch) => summary.last24Hours[ch]?.[s]));
  if (!shown.length) return <Empty icon={BellDot}>No messages in the last 24 hours.</Empty>;
  return (
    <DataTable>
      <thead>
        <tr>
          <th>Status</th>
          {NOTIFICATION_CHANNELS.map((ch) => <th key={ch} className="text-right">{CHANNEL_SHORT[ch]}</th>)}
        </tr>
      </thead>
      <tbody>
        {shown.map((s) => (
          <tr key={s}>
            <td><StatusBadge value={s} label={STATUS_TEXT[s]} /></td>
            {NOTIFICATION_CHANNELS.map((ch) => (
              <td key={ch} className="text-right tabular-nums">{summary.last24Hours[ch]?.[s] ?? 0}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

function AcknowledgeDialog({ delivery, onClose }: { delivery: Delivery | null; onClose: () => void }) {
  const ack = useAcknowledgeDelivery();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setNote('');
    setError(null);
    onClose();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!delivery) return;
    if (note.trim().length < 3) return setError('Say what was done instead.');
    setError(null);
    try {
      await ack.mutateAsync({ deliveryId: delivery.deliveryId, note: note.trim() });
      close();
    } catch (err) {
      setError(errorText(err, 'This could not be saved.'));
    }
  };

  return (
    <Dialog open={!!delivery} onOpenChange={(open) => (!open ? close() : undefined)}>
      <DialogContent>
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Mark as dealt with</DialogTitle>
            <DialogDescription>
              Use this when the message will not be sent again, for example because the person was phoned. The message and the full address are then deleted.
            </DialogDescription>
          </DialogHeader>
          {delivery ? (
            <p className="text-sm text-slate-700">
              {CHANNEL_SHORT[delivery.channel] ?? delivery.channel} to {delivery.recipientName ?? 'unknown person'}
              {delivery.destination ? ` (${delivery.destination})` : ''}
            </p>
          ) : null}
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-slate-900">What was done</span>
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={3} placeholder="For example: phoned the patient and gave the appointment time." required />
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

export default function AdminNotificationsPage() {
  const summary = useDeliverySummary();
  const [filters, setFilters] = useState<DeliveryFilters>({ unresolved: true, status: 'failed' });
  const deliveries = useDeliveries(filters);
  const retry = useRetryDelivery();
  const [acknowledging, setAcknowledging] = useState<Delivery | null>(null);
  const s = summary.data;

  const retryOne = async (d: Delivery) => {
    try {
      const r = await retry.mutateAsync({ deliveryId: d.deliveryId });
      if (r.status === 'failed') toast.error(`It failed again${r.detail ? `: ${r.detail}` : ''}`);
      else if (r.status === 'accepted' || r.status === 'delivered') toast.success('Sent');
      else toast.success('Queued to send again');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const set = (patch: Partial<DeliveryFilters>) => setFilters((f) => ({ ...f, ...patch }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Message delivery"
        description="Emails, text messages and phone alerts sent by IsanoMed. A message that fails for good stays here until someone retries it or records what was done instead."
        actions={
          <Button variant="outline" onClick={() => { summary.refetch(); deliveries.refetch(); }} disabled={summary.isFetching || deliveries.isFetching}>
            <RefreshCcw className={summary.isFetching || deliveries.isFetching ? 'animate-spin' : ''} /> Refresh
          </Button>
        }
      />

      {summary.isLoading ? <Loading rows={2} /> : summary.error || !s ? <Notice tone="error">{errorText(summary.error, 'The summary could not be loaded.')}</Notice> : (
        <>
          {s.unresolvedUrgentFailures > 0 ? (
            <Notice tone="error">
              {s.unresolvedUrgentFailures} urgent message{s.unresolvedUrgentFailures === 1 ? ' was' : 's were'} not delivered. Retry or follow up with the person another way.
            </Notice>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Failed, not dealt with" value={s.unresolvedFailures} icon={TriangleAlert} tone={s.unresolvedFailures ? 'red' : 'gray'} />
            <StatCard label="Urgent, not dealt with" value={s.unresolvedUrgentFailures} icon={TriangleAlert} tone={s.unresolvedUrgentFailures ? 'red' : 'gray'} />
            <StatCard label="Waiting to send" value={s.queued} icon={Clock} tone="amber" />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Section flush title="Last 24 hours" className="lg:col-span-2">
              <Last24Hours summary={s} />
            </Section>
            <Section title="Sending services">
              <ProviderState summary={s} />
            </Section>
          </div>
        </>
      )}

      <Section
        flush
        title="Messages"
        description="Newest first. Addresses are partly hidden."
        action={
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <select className={`${FIELD} w-auto`} aria-label="Status" value={filters.status ?? ''} onChange={(e) => set({ status: (e.target.value || undefined) as DeliveryStatus | undefined })}>
              <option value="">Any status</option>
              {DELIVERY_STATUSES.map((st) => <option key={st} value={st}>{STATUS_TEXT[st]}</option>)}
            </select>
            <select className={`${FIELD} w-auto`} aria-label="Channel" value={filters.channel ?? ''} onChange={(e) => set({ channel: (e.target.value || undefined) as NotificationChannel | undefined })}>
              <option value="">Any channel</option>
              {NOTIFICATION_CHANNELS.map((ch) => <option key={ch} value={ch}>{CHANNEL_SHORT[ch]}</option>)}
            </select>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={!!filters.urgent} onChange={(e) => set({ urgent: e.target.checked || undefined })} /> Urgent only
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={!!filters.unresolved} onChange={(e) => set({ unresolved: e.target.checked || undefined })} /> Not dealt with
            </label>
          </div>
        }
      >
        {deliveries.isLoading ? <div className="p-5"><Loading /></div> : deliveries.error ? <div className="p-5"><Notice tone="error">{errorText(deliveries.error, 'Messages could not be loaded.')}</Notice></div> : !deliveries.data?.length ? (
          <Empty icon={BellDot}>No messages match.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>Created</th><th>To</th><th>Channel</th><th>Message</th><th>Status</th><th>Follow-up</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {deliveries.data.map((d) => {
                const open = d.status === 'failed' && !d.resolvedAt;
                return (
                  <tr key={d.deliveryId}>
                    <td className="whitespace-nowrap text-xs">{when(d.createdAt)}</td>
                    <td>
                      {d.recipientName ?? <span className="text-muted-foreground">Unknown</span>}
                      {d.destination ? <div className="text-xs text-muted-foreground">{d.destination}</div> : null}
                    </td>
                    <td>{CHANNEL_SHORT[d.channel] ?? d.channel}</td>
                    <td>
                      <span className="capitalize">{words(d.category)}</span>
                      <div className="text-xs text-muted-foreground">{words(d.template)}</div>
                      {d.urgent ? <div className="mt-1"><UrgentTag /></div> : null}
                    </td>
                    <td>
                      <StatusBadge value={d.status} label={STATUS_TEXT[d.status] ?? words(d.status)} />
                      <div className="mt-1 text-xs text-muted-foreground">
                        {d.attempts} attempt{d.attempts === 1 ? '' : 's'}
                        {d.nextAttemptAt ? `, next ${when(d.nextAttemptAt)}` : ''}
                      </div>
                      {d.detail ? <div className="mt-0.5 max-w-xs text-xs text-slate-700">{d.detail}</div> : null}
                    </td>
                    <td className="text-xs">
                      {d.resolvedAt ? (
                        <>
                          <span className="font-medium text-slate-900">{d.resolution === 'acknowledged' ? 'Dealt with' : words(d.resolution)}</span> {when(d.resolvedAt)}
                          {d.resolutionNote ? <div className="max-w-xs text-muted-foreground">{d.resolutionNote}</div> : null}
                        </>
                      ) : d.resolution === 'retried' ? (
                        <>
                          <span className="font-medium text-slate-900">Retried</span>
                          {d.resolutionNote ? <div className="max-w-xs text-muted-foreground">{d.resolutionNote}</div> : null}
                        </>
                      ) : open ? (
                        <span className="text-rose-700">Needs follow-up</span>
                      ) : '—'}
                    </td>
                    <td className="text-right">
                      {open ? (
                        <div className="flex justify-end gap-2">
                          {d.canRetry ? (
                            <Button size="sm" variant="outline" disabled={retry.isPending} onClick={() => retryOne(d)}>
                              Retry
                            </Button>
                          ) : null}
                          <Button size="sm" variant="outline" onClick={() => setAcknowledging(d)}>Mark as dealt with</Button>
                        </div>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        )}
      </Section>

      <AcknowledgeDialog delivery={acknowledging} onClose={() => setAcknowledging(null)} />
    </div>
  );
}
