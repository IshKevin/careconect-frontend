'use client';

import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { MapPin, Siren } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Loading, Notice, PageHeader, Section, StatusBadge, errorText, formatDate } from '@/components/dashboard/common';
import { CallEmergencyButton } from '@/components/emergency/CallEmergency';
import { useAddLocation, useCancelOwnCase, useEmergencyNumber, useOwnCases, useSos } from '@/hooks/useEmergency';
import { CANCEL_REASONS, CLOSE_OUTCOMES, OPEN_STATUSES, type CancelReason, type CloseOutcome, type PatientCase, type SosResult } from '@/types/emergency';
import { useT, type TFunction } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/emergency';
import common from '@/i18n/messages/common';

type Key = keyof typeof text.en;

// EM07, EM08, EM10, EM14. IsanoMed is not an ambulance service: the call button is always the
// first thing on the page and works without a connection.

const newKey = () => {
  const random = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  return random.replace(/[^A-Za-z0-9]/g, '').slice(0, 40);
};

const CONTACT_STATUS: Record<string, Key> = {
  sent: 'contactSent',
  delivered: 'contactDelivered',
  failed: 'contactFailed',
  skipped: 'contactSkipped',
};
const SKIP_DETAIL: Record<string, Key> = {
  contact_not_verified: 'skipContactNotVerified',
  sms_not_available: 'skipSmsNotAvailable',
  email_not_configured: 'skipEmailNotConfigured',
  demo_address: 'skipDemoAddress',
  provider_error: 'skipProviderError',
  address_suppressed: 'skipAddressSuppressed',
  bounced: 'skipBounced',
  complained: 'skipComplained',
};
// Display text for the values in src/types/emergency.ts (the English maps there stay the fallback).
const REASON_KEY: Record<CancelReason, Key> = {
  pressed_by_mistake: 'reasonPressedByMistake',
  feeling_better: 'reasonFeelingBetter',
  got_help_elsewhere: 'reasonGotHelpElsewhere',
  other: 'reasonOther',
};
const OUTCOME_KEY: Record<CloseOutcome, Key> = {
  ambulance_dispatched: 'outcomeAmbulanceDispatched',
  advised_to_go_to_hospital: 'outcomeAdvisedToGoToHospital',
  reached_patient_safe: 'outcomeReachedPatientSafe',
  could_not_reach: 'outcomeCouldNotReach',
  false_alarm: 'outcomeFalseAlarm',
  referred_to_doctor: 'outcomeReferredToDoctor',
  other: 'outcomeOther',
};
const reasonText = (t: TFunction<typeof text.en>, r: CancelReason) => (REASON_KEY[r] ? t(REASON_KEY[r]) : CANCEL_REASONS[r] ?? r);
const outcomeText = (t: TFunction<typeof text.en>, o: string) =>
  o in OUTCOME_KEY ? t(OUTCOME_KEY[o as CloseOutcome]) : CLOSE_OUTCOMES[o as CloseOutcome] ?? o.replace(/_/g, ' ');

export default function EmergencyPage() {
  const t = useT(text);
  const tc = useT(common);
  const { number, remember } = useEmergencyNumber();
  const sos = useSos();
  const addLocation = useAddLocation();
  const { data: cases, isLoading, error, refetch } = useOwnCases();
  const pendingKey = useRef<string | null>(null);
  const [result, setResult] = useState<SosResult | null>(null);
  const [failed, setFailed] = useState(false);
  const [locationNote, setLocationNote] = useState<string | null>(null);

  const shareLocation = (caseId: string) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationNote(t('locationUnsupported'));
      return;
    }
    setLocationNote(t('locationAsking'));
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
            onSuccess: () => setLocationNote(t('locationSentOk')),
            onError: () => setLocationNote(t('locationSendFailed')),
          },
        );
      },
      () => setLocationNote(t('locationNotShared')),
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
      <PageHeader title={t('title')} description={t('description')} />

      <section className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
        <p className="text-base font-semibold text-rose-900">{t('dangerNow', { number })}</p>
        <p className="mt-1 text-sm text-rose-900/80">{t('callWorksOffline')}</p>
        <CallEmergencyButton size="lg" className="mt-4 w-full sm:w-auto" />
      </section>

      <Section title={t('askHelpTitle')} description={t('askHelpDescription')}>
        <div className="space-y-3">
          <Button type="button" size="lg" variant="destructive" className="w-full sm:w-auto" onClick={press} disabled={sos.isPending}>
            <Siren className="size-5" aria-hidden /> {sos.isPending ? t('sending') : failed ? tc('retry') : t('sendSos')}
          </Button>
          {failed ? (
            <Notice tone="error">
              {t('sosFailed', { error: errorText(sos.error), number })}
            </Notice>
          ) : null}
          {result ? (
            <Notice tone="warning">
              <p className="font-semibold">{result.duplicate ? t('alertAlreadyReceived') : t('alertSent')}</p>
              {result.advice ? <p className="mt-1">{result.advice}</p> : null}
            </Notice>
          ) : null}
          {locationNote ? (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
              <MapPin className="size-3.5" aria-hidden /> {locationNote}
            </p>
          ) : null}
        </div>
      </Section>

      {isLoading ? (
        <Loading rows={2} />
      ) : error && !cases ? (
        <Section title={t('earlierAlerts')}>
          <ErrorState error={error} onRetry={() => refetch()} />
        </Section>
      ) : (
        <>
          {open.map((c) => (
            <OpenCase key={c.caseId} c={c} onShareLocation={() => shareLocation(c.caseId)} />
          ))}
          <Section title={t('earlierAlerts')}>
            {!closed.length ? (
              <Empty icon={Siren}>{t('noEarlierAlerts')}</Empty>
            ) : (
              <ul className="divide-y divide-border">
                {closed.map((c) => (
                  <li key={c.caseId} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                    <span className="font-medium text-slate-900">{formatDate(c.createdAt)}</span>
                    <StatusBadge value={c.status} />
                    <span className="text-muted-foreground">
                      {c.status === 'cancelled' && c.cancelReason ? reasonText(t, c.cancelReason) : c.outcome ? outcomeText(t, c.outcome) : ''}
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
  const t = useT(text);
  const cancel = useCancelOwnCase();
  const [reason, setReason] = useState<CancelReason | ''>('');
  const [reasonMissing, setReasonMissing] = useState(false);
  const [notes, setNotes] = useState('');
  const [forwarded, setForwarded] = useState(false);

  const submitCancel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      setReasonMissing(true);
      return;
    }
    cancel.mutate(
      { caseId: c.caseId, reason, notes: notes.trim() || undefined },
      {
        onSuccess: (data) => {
          if (data.cancelRequested) setForwarded(true);
          else toast.success(t('alertCancelled'));
        },
        onError: (err) => toast.error(errorText(err)),
      },
    );
  };

  return (
    <Section
      title={<span className="flex flex-wrap items-center gap-2">{t('currentAlert')} <StatusBadge value={c.level} /> <StatusBadge value={c.status} /></span>}
      description={t('startedOn', { date: formatDate(c.createdAt) })}
    >
      <div className="space-y-4 text-sm">
        <p>
          {c.acknowledged ? t('responderHandling') : t('waitingResponder')}
        </p>

        {c.dispatches?.length ? (
          <div>
            <p className="font-medium text-slate-900">{t('dispatchTitle')}</p>
            {/* The server's wording, as given: it says help was sent only when the responder confirmed it. */}
            <ul className="mt-1 space-y-1">
              {c.dispatches.map((d, i) => (
                <li key={`${d.responder}-${i}`} className={d.confirmed ? 'font-medium text-emerald-800' : 'text-slate-700'}>
                  <span aria-hidden>{d.confirmed ? '✓ ' : '… '}</span>
                  {d.message}
                  {d.confirmed && d.etaMinutes !== null ? ` ${t('etaMinutes', { minutes: d.etaMinutes })}` : ''}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {c.contacts.length ? (
          <div>
            <p className="font-medium text-slate-900">{t('contactsTitle')}</p>
            <ul className="mt-1 space-y-1">
              {c.contacts.map((k, i) => (
                <li key={`${k.name}-${i}`} className="flex flex-wrap gap-2">
                  <span>{k.name}:</span>
                  <span className={k.status === 'failed' ? 'text-rose-700' : k.status === 'delivered' ? 'text-emerald-700' : 'text-slate-600'}>
                    {k.status !== 'delivered' && k.status !== 'sent' && k.detail
                      ? t('contactStatusWithReason', {
                          status: CONTACT_STATUS[k.status] ? t(CONTACT_STATUS[k.status]) : k.status,
                          reason: SKIP_DETAIL[k.detail] ? t(SKIP_DETAIL[k.detail]) : k.detail.replace(/_/g, ' '),
                        })
                      : CONTACT_STATUS[k.status] ? t(CONTACT_STATUS[k.status]) : k.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {!c.locationShared ? (
          <Button type="button" variant="outline" size="lg" onClick={onShareLocation}>
            <MapPin className="size-4" aria-hidden /> {t('shareLocation')}
          </Button>
        ) : (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="size-3.5" aria-hidden /> {t('locationSharedShort')}</p>
        )}

        {forwarded ? (
          <Notice tone="info">{t('forwarded')}</Notice>
        ) : (
          <form onSubmit={submitCancel} className="space-y-2 rounded-lg border border-border p-3" noValidate>
            <p className="font-medium text-slate-900">{t('cancelTitle')}</p>
            <label htmlFor={`reason-${c.caseId}`} className="block text-sm text-slate-700">{t('reasonLabel')}</label>
            <select
              id={`reason-${c.caseId}`}
              className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
              value={reason}
              onChange={(e) => {
                setReason(e.target.value as CancelReason);
                setReasonMissing(false);
              }}
              aria-invalid={reasonMissing || undefined}
              aria-describedby={reasonMissing ? `reason-${c.caseId}-error` : undefined}
            >
              <option value="">{t('chooseReason')}</option>
              {(Object.keys(CANCEL_REASONS) as CancelReason[]).map((key) => (
                <option key={key} value={key}>{reasonText(t, key)}</option>
              ))}
            </select>
            {reasonMissing ? (
              <p id={`reason-${c.caseId}-error`} className="text-xs text-rose-700">{t('chooseReason')}</p>
            ) : null}
            <label htmlFor={`notes-${c.caseId}`} className="block text-sm text-slate-700">{t('notesLabel')}</label>
            <textarea
              id={`notes-${c.caseId}`}
              className="min-h-16 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              maxLength={500}
              placeholder={t('notesPlaceholder')}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <Button type="submit" variant="outline" size="lg" disabled={cancel.isPending}>
              {cancel.isPending ? t('cancelling') : t('cancelAlert')}
            </Button>
          </form>
        )}
      </div>
    </Section>
  );
}
