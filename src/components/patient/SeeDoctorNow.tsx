'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, Hourglass, Video } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Notice, errorText } from '@/components/dashboard/common';
import { useCurrentScreeningVisit, useJoinScreeningQueue } from '@/hooks/useScreening';
import { useSetConsent } from '@/hooks/usePatientHealth';
import { aheadOf, errorCode, isActiveVisit, REASON_MAX } from '@/lib/screening';
import { useI18n, useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/screening';

/**
 * "See a doctor now (video)": join the live screening queue, or open the visit already going on.
 * compact: a short card for the patient home (the reason field is on the check-ups page).
 */
export function SeeDoctorNow({ compact = false }: { compact?: boolean }) {
  const t = useT(text);
  const { lang } = useI18n();
  const router = useRouter();
  const current = useCurrentScreeningVisit();
  const joinQueue = useJoinScreeningQueue();
  const setConsent = useSetConsent();
  const [reason, setReason] = useState('');
  const [needsConsent, setNeedsConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const visit = current.data && isActiveVisit(current.data) ? current.data : null;
  const ahead = visit ? aheadOf(visit) : null;

  const join = async () => {
    setError(null);
    try {
      const r = reason.trim();
      const created = await joinQueue.mutateAsync({ ...(r ? { reason: r.slice(0, REASON_MAX) } : {}), language: lang });
      router.push(`/patient/screening/visits/${created.visitId}`);
    } catch (err) {
      if (errorCode(err) === 'CONSENT_REQUIRED') setNeedsConsent(true);
      else setError(errorText(err));
    }
  };

  const agreeAndJoin = async () => {
    setError(null);
    try {
      await setConsent.mutateAsync({ purpose: 'telemedicine', decision: 'granted' });
      setNeedsConsent(false);
    } catch (err) {
      setError(errorText(err));
      return;
    }
    await join();
  };

  const busy = joinQueue.isPending || setConsent.isPending;
  return (
    <section aria-labelledby="see-doctor-now" className="flex flex-col gap-4 rounded-3xl border border-brand-200/70 bg-gradient-to-br from-brand-50 via-card to-sky-50 p-5 shadow-[var(--shadow-card)]">
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-600 text-white shadow-sm">
          <Video className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="see-doctor-now" className="text-lg font-semibold text-foreground">{t('nowTitle')}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground" aria-live="polite">
            {visit
              ? visit.status === 'in_call'
                ? t('doctorReady')
                : ahead == null
                  ? t('placeUnknown')
                  : ahead === 0
                    ? t('placeNext')
                    : t('placeAhead', { count: ahead })
              : t('nowText')}
          </p>
        </div>
      </div>
      {visit ? (
        <Button asChild className="h-11 self-start">
          <Link href={`/patient/screening/visits/${visit.visitId}`}>
            {visit.status === 'in_call' ? <Video aria-hidden /> : <Hourglass aria-hidden />} {visit.status === 'in_call' ? t('joinCall') : t('openQueue')} <ChevronRight aria-hidden />
          </Link>
        </Button>
      ) : (
        <>
          {!compact ? (
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-foreground">{t('reasonLabel')} <span className="font-normal text-muted-foreground">{t('optional')}</span></span>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={REASON_MAX}
                rows={2}
                className="w-full rounded-xl border border-input bg-card px-3 py-2 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <span className="block text-xs text-muted-foreground">{t('reasonHint')}</span>
            </label>
          ) : null}
          {needsConsent ? (
            <Notice tone="warning">
              <p>{t('consentText')}</p>
              <Button className="mt-2 h-10" onClick={() => void agreeAndJoin()} disabled={busy}>{t('consentAgree')}</Button>
            </Notice>
          ) : null}
          {error ? <Notice tone="error">{error}</Notice> : null}
          <div className="flex flex-wrap items-center gap-3">
            {!needsConsent ? (
              <Button className="h-11" onClick={() => void join()} disabled={busy || current.isLoading}>
                <Video aria-hidden /> {busy ? t('joining') : t('joinQueue')}
              </Button>
            ) : null}
            {compact ? (
              <Link href="/patient/screening" className="text-sm font-semibold text-brand-700 hover:underline">{t('allCheckups')}</Link>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">{t('notEmergency')}</p>
        </>
      )}
    </section>
  );
}
