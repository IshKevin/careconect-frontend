'use client';

import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { MapPin, Siren } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText, formatDate } from '@/components/dashboard/common';
import { CallEmergencyButton } from '@/components/emergency/CallEmergency';
import { useAddLocation, useCancelOwnCase, useEmergencyNumber, useOwnCases, useSos } from '@/hooks/useEmergency';
import { CANCEL_REASONS, OPEN_STATUSES, type CancelReason, type PatientCase, type SosResult } from '@/types/emergency';

// EM07, EM08, EM10, EM14. IsanoMed is not an ambulance service: the call button is always the
// first thing on the page and works without a connection.

const newKey = () => {
  const random = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  return random.replace(/[^A-Za-z0-9]/g, '').slice(0, 40);
};

const CONTACT_STATUS: Record<string, string> = {
  sent: 'Sent – delivery not yet confirmed',
  delivered: 'Delivered',
  failed: 'Could not be sent',
  skipped: 'Not sent',
};
const SKIP_DETAIL: Record<string, string> = {
  contact_not_verified: 'this contact has not confirmed their email yet',
  sms_not_available: 'no email address, and text messages are not available yet',
  email_not_configured: 'email is not set up on this server',
  demo_address: 'demo address',
  provider_error: 'the email service did not accept it',
  address_suppressed: 'emails to this address bounced before',
  bounced: 'the email bounced',
  complained: 'the address refused the email',
};

export default function EmergencyPage() {
  const { number, remember } = useEmergencyNumber();
  const sos = useSos();
  const addLocation = useAddLocation();
  const { data: cases, isLoading, error } = useOwnCases();
  const pendingKey = useRef<string | null>(null);
  const [result, setResult] = useState<SosResult | null>(null);
  const [failed, setFailed] = useState(false);
  const [locationNote, setLocationNote] = useState<string | null>(null);

  const shareLocation = (caseId: string) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationNote('This browser cannot share your location.');
      return;
    }
    setLocationNote('Asking for your location…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        addLocation.mutate(
          {
            caseId,
            location: {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
              accuracyM: Number.isFinite(pos.coords.accuracy) ? Math.round(pos.coords.accuracy) : undefined,
              capturedAt: new Date(pos.timestamp).toISOString(),
            },
          },
          {
            onSuccess: () => setLocationNote('Your location was shared with the people helping you.'),
            onError: () => setLocationNote('Your location could not be sent. This does not affect your alert.'),
          },
        );
      },
      () => setLocationNote('Location not shared. Your alert was still sent.'),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  };

  // One press = one key. A retry after a failure re-sends the same key, so the server never
  // opens a second emergency for the same press.
  const press = () => {
    if (!pendingKey.current) pendingKey.current = newKey();
    setFailed(false);
    sos.mutate(
      { idempotencyKey: pendingKey.current },
      {
        onSuccess: (data) => {
          pendingKey.current = null;
          setResult(data);
          remember(data.emergencyNumber);
          if (data.caseId) shareLocation(data.caseId);
        },
        onError: () => setFailed(true),
      },
    );
  };

  const open = cases?.filter((c) => OPEN_STATUSES.includes(c.status)) ?? [];
  const closed = cases?.filter((c) => !OPEN_STATUSES.includes(c.status)) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="Emergency" description="Get help now. In an emergency, always call first." />

      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
        <p className="text-base font-semibold text-rose-900">In danger now? Call {number}.</p>
        <p className="mt-1 text-sm text-rose-900/80">
          Calling works even if this app cannot reach IsanoMed. IsanoMed is not an ambulance service.
        </p>
        <CallEmergencyButton size="lg" className="mt-4 w-full sm:w-auto" />
      </section>

      <Section title="Ask for help through IsanoMed" description="Alerts the IsanoMed responders on duty and, if you allowed it, your verified emergency contacts.">
        <div className="space-y-3">
          <Button type="button" size="lg" variant="destructive" className="w-full sm:w-auto" onClick={press} disabled={sos.isPending}>
            <Siren className="size-5" /> {sos.isPending ? 'Sending…' : failed ? 'Try again' : 'Send SOS'}
          </Button>
          {failed ? (
            <Notice tone="error">
              The alert could not be sent ({errorText(sos.error)}). Call {number} now, and press Try again when you can.
            </Notice>
          ) : null}
          {result ? (
            <Notice tone="warning">
              <p className="font-semibold">{result.duplicate ? 'Your alert was already received.' : 'Your alert was sent.'}</p>
              {result.advice ? <p className="mt-1">{result.advice}</p> : null}
            </Notice>
          ) : null}
          {locationNote ? (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="size-3.5" /> {locationNote}
            </p>
          ) : null}
        </div>
      </Section>

      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      {isLoading ? (
        <Loading rows={2} />
      ) : (
        <>
          {open.map((c) => (
            <OpenCase key={c.caseId} c={c} onShareLocation={() => shareLocation(c.caseId)} />
          ))}
          <Section title="Earlier alerts">
            {!closed.length ? (
              <Empty icon={Siren}>No earlier alerts.</Empty>
            ) : (
              <ul className="divide-y divide-border">
                {closed.map((c) => (
                  <li key={c.caseId} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                    <span className="font-medium text-slate-900">{formatDate(c.createdAt)}</span>
                    <StatusBadge value={c.status} />
                    <span className="text-muted-foreground">
                      {c.status === 'cancelled' && c.cancelReason ? CANCEL_REASONS[c.cancelReason] : c.outcome ? c.outcome.replace(/_/g, ' ') : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </>
      )}
    </div>
  );
}

function OpenCase({ c, onShareLocation }: { c: PatientCase; onShareLocation: () => void }) {
  const cancel = useCancelOwnCase();
  const [reason, setReason] = useState<CancelReason | ''>('');
  const [notes, setNotes] = useState('');
  const [forwarded, setForwarded] = useState(false);

  const submitCancel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return toast.error('Choose a reason');
    cancel.mutate(
      { caseId: c.caseId, reason, notes: notes.trim() || undefined },
      {
        onSuccess: (data) => {
          if (data.cancelRequested) setForwarded(true);
          else toast.success('Alert cancelled');
        },
        onError: (err) => toast.error(errorText(err)),
      },
    );
  };

  return (
    <Section
      title={<span className="flex items-center gap-2">Current alert <StatusBadge value={c.level} /> <StatusBadge value={c.status} /></span>}
      description={`Started ${formatDate(c.createdAt)}.`}
    >
      <div className="space-y-4 text-sm">
        <p>
          {c.acknowledged
            ? 'A responder is handling your alert.'
            : 'Waiting for a responder. If you need help now, call the emergency number above.'}
        </p>

        {c.dispatches?.length ? (
          <div>
            <p className="font-medium text-slate-900">Ambulance and responders</p>
            {/* The server's wording, as given: it says help was sent only when the responder confirmed it. */}
            <ul className="mt-1 space-y-1">
              {c.dispatches.map((d, i) => (
                <li key={`${d.responder}-${i}`} className={d.confirmed ? 'font-medium text-emerald-800' : 'text-slate-700'}>
                  <span aria-hidden>{d.confirmed ? '✓ ' : '… '}</span>
                  {d.message}
                  {d.confirmed && d.etaMinutes !== null ? ` Expected in about ${d.etaMinutes} minutes.` : ''}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {c.contacts.length ? (
          <div>
            <p className="font-medium text-slate-900">Your emergency contacts</p>
            <ul className="mt-1 space-y-1">
              {c.contacts.map((k, i) => (
                <li key={`${k.name}-${i}`} className="flex flex-wrap gap-2">
                  <span>{k.name}:</span>
                  <span className={k.status === 'failed' ? 'text-rose-700' : k.status === 'delivered' ? 'text-emerald-700' : 'text-slate-600'}>
                    {CONTACT_STATUS[k.status] ?? k.status}
                    {k.status !== 'delivered' && k.status !== 'sent' && k.detail ? ` (${SKIP_DETAIL[k.detail] ?? k.detail.replace(/_/g, ' ')})` : ''}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {!c.locationShared ? (
          <Button type="button" variant="outline" size="sm" onClick={onShareLocation}>
            <MapPin className="size-4" /> Share my location
          </Button>
        ) : (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="size-3.5" /> Location shared.</p>
        )}

        {forwarded ? (
          <Notice tone="info">A responder is already handling this alert. We told them you are safe; they will close it.</Notice>
        ) : (
          <form onSubmit={submitCancel} className="space-y-2 rounded-lg border border-border p-3">
            <p className="font-medium text-slate-900">Safe now? Cancel this alert</p>
            <select
              className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm"
              value={reason}
              onChange={(e) => setReason(e.target.value as CancelReason)}
              aria-label="Reason"
            >
              <option value="">Choose a reason</option>
              {Object.entries(CANCEL_REASONS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <textarea
              className="min-h-16 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm"
              maxLength={500}
              placeholder="Anything to add (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <Button type="submit" variant="outline" size="sm" disabled={cancel.isPending}>
              {cancel.isPending ? 'Cancelling…' : 'Cancel alert'}
            </Button>
          </form>
        )}
      </div>
    </Section>
  );
}
