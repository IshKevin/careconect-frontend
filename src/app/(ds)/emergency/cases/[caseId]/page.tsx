'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { toast } from 'sonner';
import { AlertTriangle, ArrowLeft, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { DispatchPanel } from '@/components/emergency/DispatchPanel';
import { useAcknowledge, useAddNote, useCloseCase, useConsoleCase, useEscalate } from '@/hooks/useEmergency';
import { ATTENTION_LABEL, CANCEL_REASONS, CLOSE_OUTCOMES, OPEN_STATUSES, type CloseOutcome, type ConsoleCaseDetail } from '@/types/emergency';

// EM12, EM13, EM15: one alert. Every action here is recorded in the alert's history and the audit log.

const when = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '—');
const field = 'w-full rounded-lg border border-input bg-card px-3 py-2 text-sm';

const EVENT_LABEL: Record<string, string> = {
  opened: 'Alert opened',
  signal_added: 'New signal',
  level_raised: 'Level raised',
  location_added: 'Location shared',
  responders_notified: 'Responders alerted',
  no_responders: 'No responders to alert',
  contacts_notified: 'Emergency contacts alerted',
  contacts_not_notified: 'Contacts not alerted',
  acknowledged: 'Acknowledged',
  taken_over: 'Taken over',
  escalated: 'Escalated',
  unacknowledged: 'Still not acknowledged',
  note: 'Note',
  patient_reported_safe: 'Patient says they are safe',
  cancelled: 'Cancelled by patient',
  closed: 'Closed',
};

const describe = (data: Record<string, unknown>) => {
  const parts: string[] = [];
  if (typeof data.text === 'string') parts.push(data.text);
  if (typeof data.reason === 'string') parts.push(CANCEL_REASONS[data.reason as keyof typeof CANCEL_REASONS] ?? data.reason.replace(/_/g, ' '));
  if (typeof data.outcome === 'string') parts.push(CLOSE_OUTCOMES[data.outcome as CloseOutcome] ?? data.outcome);
  if (typeof data.source === 'string') parts.push(`from ${data.source}`);
  if (typeof data.level === 'string') parts.push(data.level);
  if (typeof data.from === 'string' && typeof data.to === 'string') parts.push(`${data.from} → ${data.to}`);
  if (typeof data.tier === 'number') parts.push(`tier ${data.tier}`);
  if (typeof data.recipients === 'number') parts.push(`${data.accepted ?? 0} of ${data.recipients} sent`);
  if (typeof data.notes === 'string' && data.notes) parts.push(data.notes);
  return parts.join(' · ');
};

const DELIVERY: Record<string, string> = {
  accepted: 'Sent, delivery not confirmed',
  delivered: 'Delivered',
  failed: 'Failed',
  skipped: 'Not sent',
};

export default function EmergencyCasePage() {
  const { caseId } = useParams<{ caseId: string }>();
  const { data: c, isLoading, error } = useConsoleCase(caseId);

  return (
    <div className="space-y-6">
      <Link href="/emergency" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-slate-900">
        <ArrowLeft className="size-4" /> All alerts
      </Link>
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      {isLoading || !c ? <Loading rows={4} /> : <CaseView c={c} />}
    </div>
  );
}

function CaseView({ c }: { c: ConsoleCaseDetail }) {
  const open = OPEN_STATUSES.includes(c.status);
  return (
    <>
      <PageHeader
        title={<span className="flex flex-wrap items-center gap-2">{c.patient.name} <StatusBadge value={c.level} /> <StatusBadge value={c.status} /></span>}
        description={`Raised ${when(c.createdAt)} by ${c.source.toUpperCase()}. ${c.owner ? `Handled by ${c.owner.name ?? 'a responder'}.` : 'Nobody has acknowledged it yet.'}`}
      />
      {c.needsAttention ? (
        <Notice tone="error">
          <span className="flex items-center gap-2 font-semibold"><AlertTriangle className="size-4" /> {ATTENTION_LABEL[c.needsAttention] ?? c.needsAttention.replace(/_/g, ' ')}</span>
        </Notice>
      ) : null}
      {!c.owner && open && c.nextEscalationAt ? (
        <Notice tone="warning">Escalates to the next responders at {when(c.nextEscalationAt)} unless someone acknowledges it.</Notice>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Patient">
          <dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Phone</dt>
            <dd>{c.patient.phone ? <a className="inline-flex items-center gap-1 font-medium underline" href={`tel:${c.patient.phone}`}><Phone className="size-3.5" />{c.patient.phone}</a> : '—'}</dd>
            <dt className="text-muted-foreground">Born</dt>
            <dd>{c.patient.dateOfBirth ?? '—'}</dd>
            <dt className="text-muted-foreground">Sex</dt>
            <dd className="capitalize">{c.patient.gender ?? '—'}</dd>
            <dt className="text-muted-foreground">Allergies</dt>
            <dd>{c.patient.allergies.length ? c.patient.allergies.map((a) => `${a.name}${a.severity ? ` (${a.severity})` : ''}${a.verification !== 'verified' ? ' – not verified' : ''}`).join('; ') : 'None recorded'}</dd>
            <dt className="text-muted-foreground">Conditions</dt>
            <dd>{c.patient.conditions.length ? c.patient.conditions.map((x) => `${x.name}${x.verification !== 'verified' ? ' – not verified' : ''}`).join('; ') : 'None recorded'}</dd>
            <dt className="text-muted-foreground">Contacts</dt>
            <dd className="space-y-1">
              {c.patient.contacts.length
                ? c.patient.contacts.map((k, i) => (
                    <div key={i}>
                      {k.name}{k.relationship ? ` (${k.relationship})` : ''}:{' '}
                      <a className="underline" href={`tel:${k.phone}`}>{k.phone}</a>
                      {!k.verified ? <span className="text-xs text-muted-foreground"> – not verified</span> : null}
                    </div>
                  ))
                : 'None'}
            </dd>
          </dl>
        </Section>

        <Section title="Location">
          {c.location ? (
            <div className="space-y-1 text-sm">
              <a
                className="inline-flex items-center gap-1 font-medium underline"
                href={`https://www.openstreetmap.org/?mlat=${c.location.latitude}&mlon=${c.location.longitude}#map=17/${c.location.latitude}/${c.location.longitude}`}
                target="_blank"
                rel="noreferrer"
              >
                <MapPin className="size-4" /> Open map ({c.location.latitude.toFixed(5)}, {c.location.longitude.toFixed(5)})
              </a>
              <p className="text-xs text-muted-foreground">
                Accurate to {c.location.accuracyM !== null ? `about ${c.location.accuracyM} m` : 'an unknown distance'}. Taken {when(c.location.capturedAt)}, received {when(c.location.receivedAt)}.
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">The patient has not shared a location.</p>
          )}
        </Section>
      </div>

      <DispatchPanel c={c} open={open} />

      {open ? <Actions c={c} /> : <ClosedSummary c={c} />}

      <Section title="What was detected" description="The rules matched and the facts they were checked against.">
        <ul className="divide-y divide-border text-sm">
          {c.signals.map((s, i) => (
            <li key={i} className="space-y-1 py-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge value={s.level} />
                <span className="font-medium">{s.source}</span>
                <span className="text-xs text-muted-foreground">{when(s.createdAt)}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Rules: {s.matchedRules.length ? s.matchedRules.join(', ') : 'none'} · {s.ruleSet ?? 'rule set unavailable (safety fallback used)'}
              </p>
              <p className="break-all font-mono text-xs text-slate-600">{JSON.stringify(s.facts)}</p>
            </li>
          ))}
        </ul>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="History">
          <ol className="space-y-2 text-sm">
            {c.events.map((e, i) => (
              <li key={i}>
                <span className="font-medium">{EVENT_LABEL[e.type] ?? e.type.replace(/_/g, ' ')}</span>
                <span className="text-muted-foreground"> · {when(e.createdAt)}{e.actorName ? ` · ${e.actorName}` : ''}</span>
                {describe(e.data) ? <p className="text-xs text-slate-600">{describe(e.data)}</p> : null}
              </li>
            ))}
          </ol>
        </Section>

        <Section title="Alerts sent" description="Delivered only when the email service confirmed it.">
          {!c.notifications.length ? (
            <p className="text-sm text-muted-foreground">None.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {c.notifications.map((n, i) => (
                <li key={i} className="flex flex-wrap items-center gap-2 py-2">
                  <span className="font-medium">{n.recipientName}</span>
                  <span className="text-xs text-muted-foreground">
                    {n.recipientKind === 'responder' ? `responder, tier ${n.escalationTier ?? 1}` : 'contact'} · {n.channel}
                  </span>
                  <span className={n.status === 'failed' ? 'text-xs font-semibold text-rose-700' : 'text-xs text-slate-600'}>
                    {DELIVERY[n.status] ?? n.status}{n.detail ? ` (${n.detail.replace(/_/g, ' ')})` : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  );
}

function ClosedSummary({ c }: { c: ConsoleCaseDetail }) {
  return (
    <Section title="Outcome">
      <div className="space-y-1 text-sm">
        {c.status === 'cancelled' ? (
          <p>Cancelled by the patient: {c.cancelReason ? CANCEL_REASONS[c.cancelReason] : '—'}{c.cancelNotes ? ` – ${c.cancelNotes}` : ''}</p>
        ) : (
          <>
            <p className="font-medium">{c.outcome ? CLOSE_OUTCOMES[c.outcome] : '—'}</p>
            {c.outcomeNotes ? <p>{c.outcomeNotes}</p> : null}
            {c.followUp ? <p className="text-muted-foreground">Follow-up: {c.followUp}</p> : null}
          </>
        )}
        <p className="text-xs text-muted-foreground">Closed {when(c.closedAt)}.</p>
      </div>
    </Section>
  );
}

function Actions({ c }: { c: ConsoleCaseDetail }) {
  const ack = useAcknowledge(c.caseId);
  const note = useAddNote(c.caseId);
  const escalate = useEscalate(c.caseId);
  const close = useCloseCase(c.caseId);
  const [takeOverMessage, setTakeOverMessage] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [reason, setReason] = useState('');
  const [outcome, setOutcome] = useState<CloseOutcome | ''>('');
  const [outcomeNotes, setOutcomeNotes] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [confirmationReference, setConfirmationReference] = useState('');
  const [closeError, setCloseError] = useState<string | null>(null);
  // CC13: "Ambulance sent" needs a confirmed dispatch, or the reference the ambulance service gave.
  const dispatchConfirmed = (c.dispatches ?? []).some((d) => d.status === 'dispatch_confirmed');
  const needsReference = outcome === 'ambulance_dispatched' && !dispatchConfirmed;

  const acknowledge = (takeOver: boolean) =>
    ack.mutate(takeOver, {
      onSuccess: () => {
        setTakeOverMessage(null);
        toast.success(takeOver ? 'You are now handling this alert' : 'Acknowledged');
      },
      onError: (err) => {
        const status = (err as { response?: { status?: number } }).response?.status;
        if (status === 409 && !takeOver) setTakeOverMessage(errorText(err));
        else toast.error(errorText(err));
      },
    });

  const run = <A,>(m: { mutate: (a: A, o: { onSuccess: () => void; onError: (e: unknown) => void }) => void }, arg: A, done: string, reset: () => void) =>
    m.mutate(arg, { onSuccess: () => { toast.success(done); reset(); }, onError: (e) => toast.error(errorText(e)) });

  const submitClose = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outcome) return toast.error('Choose an outcome');
    if (outcome === 'other' && !outcomeNotes.trim()) return toast.error('Describe the outcome');
    setCloseError(null);
    close.mutate(
      {
        outcome,
        notes: outcomeNotes.trim() || undefined,
        followUp: followUp.trim() || undefined,
        confirmationReference: needsReference && confirmationReference.trim() ? confirmationReference.trim() : undefined,
      },
      {
        onSuccess: () => toast.success('Alert closed'),
        // The server's message (for example the 400 for "ambulance sent" without a confirmation) is shown next to the form.
        onError: (e) => setCloseError(errorText(e)),
      },
    );
  };

  return (
    <Section title="Actions">
      <div className="space-y-5 text-sm">
        <div className="flex flex-wrap gap-2">
          {!c.owner ? (
            <Button type="button" onClick={() => acknowledge(false)} disabled={ack.isPending}>Acknowledge</Button>
          ) : (
            <Button type="button" variant="outline" onClick={() => acknowledge(false)} disabled={ack.isPending}>I am handling this</Button>
          )}
        </div>
        {takeOverMessage ? (
          <Notice tone="warning">
            {takeOverMessage}
            <Button type="button" size="sm" variant="outline" className="ml-2" onClick={() => acknowledge(true)} disabled={ack.isPending}>Take over</Button>
          </Notice>
        ) : null}

        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!noteText.trim()) return;
            run(note, noteText.trim(), 'Note added', () => setNoteText(''));
          }}
        >
          <label className="grid gap-1.5">
            <span className="font-medium text-slate-700">Add a note</span>
            <textarea className={`${field} min-h-16`} maxLength={2000} value={noteText} onChange={(e) => setNoteText(e.target.value)} />
          </label>
          <Button type="submit" size="sm" variant="outline" disabled={note.isPending || !noteText.trim()}>Add note</Button>
        </form>

        {c.escalationTier < 2 ? (
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (reason.trim().length < 3) return toast.error('Say why you are escalating');
              run(escalate, reason.trim(), 'Escalated', () => setReason(''));
            }}
          >
            <label className="grid gap-1.5">
              <span className="font-medium text-slate-700">Escalate to the next responders</span>
              <input className={field} maxLength={500} placeholder="Why" value={reason} onChange={(e) => setReason(e.target.value)} />
            </label>
            <Button type="submit" size="sm" variant="outline" disabled={escalate.isPending}>Escalate</Button>
          </form>
        ) : null}

        <form className="space-y-2 rounded-lg border border-border p-3" onSubmit={submitClose}>
          <p className="font-medium text-slate-900">Close with an outcome</p>
          {!c.owner ? <p className="text-xs text-muted-foreground">Acknowledge the alert first.</p> : null}
          <select className={field} value={outcome} onChange={(e) => setOutcome(e.target.value as CloseOutcome)} aria-label="Outcome">
            <option value="">Choose an outcome</option>
            {Object.entries(CLOSE_OUTCOMES).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          {needsReference ? (
            <div className="space-y-1">
              <label htmlFor="close-confirmation-ref" className="block text-sm font-medium text-slate-700">Ambulance service’s reference</label>
              <input
                id="close-confirmation-ref"
                aria-describedby="close-confirmation-ref-hint"
                className={field}
                maxLength={200}
                value={confirmationReference}
                onChange={(e) => setConfirmationReference(e.target.value)}
              />
              <p id="close-confirmation-ref-hint" className="text-xs text-muted-foreground">
                No dispatch is confirmed above. Give the reference the ambulance service gave you (for example when you called 912), or record the dispatch first.
              </p>
            </div>
          ) : null}
          <textarea
            className={`${field} min-h-16`}
            maxLength={2000}
            aria-label="What happened"
            placeholder={outcome === 'other' ? 'Describe the outcome (required)' : 'What happened (optional)'}
            value={outcomeNotes}
            onChange={(e) => setOutcomeNotes(e.target.value)}
          />
          <input className={field} maxLength={1000} aria-label="Follow-up" placeholder="Follow-up (optional), e.g. doctor review tomorrow" value={followUp} onChange={(e) => setFollowUp(e.target.value)} />
          {closeError ? <Notice tone="error">{closeError}</Notice> : null}
          <Button type="submit" size="sm" disabled={close.isPending || !c.owner}>Close alert</Button>
        </form>
      </div>
    </Section>
  );
}
