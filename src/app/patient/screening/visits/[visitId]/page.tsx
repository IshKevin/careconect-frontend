'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { CalendarPlus, CheckCircle2, Hourglass, LogOut, Pill, Siren, Smartphone, Video } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Loading, Notice, errorText } from '@/components/dashboard/common';
import { Logo } from '@/components/layout/Logo';
import VideoCall from '@/components/consultation/VideoCall';
import { CallEmergencyButton } from '@/components/emergency/CallEmergency';
import type { JoinDetails } from '@/hooks/useVideo';
import { exchangeScreeningLink, getScreeningVisit, leaveScreeningLink, joinScreeningVideo, leaveScreeningVisit, type ScreeningJoin, type ScreeningVisit } from '@/lib/api/screening';
import { aheadOf, isActiveVisit, outcomeAction, VISIT_POLL_MS } from '@/lib/screening';
import { safeLocalStorage } from '@/lib/storage';
import { formatDateTime } from '@/i18n/format';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/screening';

// The patient's page for one live video screening visit (engine-api-ready.md section 2): the waiting
// room (place in the queue, leave), then the video call once a doctor takes the visit, then what the
// doctor decided. It lives outside the signed-in shell because the mobile app (Expo Go has no WebRTC)
// opens it in the phone's browser with a 15-minute join link (?link=…) and no session.

const asDetails = (join: ScreeningJoin): JoinDetails => ({
  appointmentId: null,
  screeningVisitId: join.screeningVisitId,
  joinToken: join.joinToken,
  iceServers: join.iceServers as JoinDetails['iceServers'],
  expiresAt: join.expiresAt,
  isOwner: join.isOwner,
});

export default function ScreeningVisitPage() {
  return (
    <Suspense fallback={null}>
      <VisitInner />
    </Suspense>
  );
}

function VisitInner() {
  const t = useT(text);
  const { visitId } = useParams<{ visitId: string }>();
  const link = useSearchParams().get('link');
  const [visit, setVisit] = useState<ScreeningVisit | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fatal, setFatal] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const latestJoin = useRef<ScreeningJoin | null>(null);

  useEffect(() => setSignedIn(Boolean(safeLocalStorage.getItem('accessToken'))), []);

  const refresh = useCallback(async () => {
    try {
      if (link) {
        const res = await exchangeScreeningLink(link);
        if (res.join) latestJoin.current = res.join;
        setVisit(res.visit);
      } else {
        setVisit(await getScreeningVisit(visitId));
      }
      setError(null);
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      // 401: the link expired or was replaced; 404: not this patient's visit. Nothing to poll for.
      if (status === 401 || status === 404 || status === 403) setFatal(true);
      setError(errorText(err, t('visitLoadFailed')));
    }
  }, [link, visitId, t]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Ask again every few seconds while the patient waits or is in the call (to see when it ends).
  const active = visit ? isActiveVisit(visit) : !fatal;
  useEffect(() => {
    if (!active || fatal) return undefined;
    const timer = setInterval(() => void refresh(), VISIT_POLL_MS);
    return () => clearInterval(timer);
  }, [active, fatal, refresh]);

  const joinCall = useCallback(async (): Promise<JoinDetails> => {
    if (link) {
      if (!latestJoin.current) {
        const res = await exchangeScreeningLink(link);
        latestJoin.current = res.join;
      }
      if (!latestJoin.current) throw new Error(t('notTakenYet'));
      return asDetails(latestJoin.current);
    }
    return asDetails(await joinScreeningVideo(visitId));
  }, [link, visitId, t]);

  const leave = async () => {
    setLeaving(true);
    try {
      setVisit(link ? await leaveScreeningLink(link) : await leaveScreeningVisit(visitId));
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLeaving(false);
    }
  };

  const ahead = visit ? aheadOf(visit) : null;
  const action = visit ? outcomeAction(visit.outcome) : null;
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border/60 bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Logo href={signedIn ? '/patient' : '/'} />
          {signedIn && !link ? (
            <Link href="/patient/screening" className="text-sm font-medium text-brand-700 hover:underline">
              {t('backToCheckups')}
            </Link>
          ) : null}
        </div>
      </header>
      <main id="main" className="mx-auto max-w-3xl space-y-5 px-4 py-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{t('visitTitle')}</h1>

        {!visit && !error ? <Loading rows={2} /> : null}
        {error ? <Notice tone={fatal ? 'error' : 'warning'}>{error}</Notice> : null}

        {visit?.status === 'waiting' ? (
          <section className="space-y-4 rounded-3xl hero-gradient p-6 text-white shadow-[var(--shadow-raised)]" aria-live="polite">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium ring-1 ring-white/20">
              <Hourglass className="size-3.5" aria-hidden /> {t('statusWaiting')}
            </p>
            <p className="text-2xl font-semibold">{ahead == null ? t('placeUnknown') : ahead === 0 ? t('placeNext') : t('placeAhead', { count: ahead })}</p>
            {visit.position != null ? <p className="text-5xl font-semibold tabular-nums" aria-label={t('placeNumber', { position: visit.position })}>#{visit.position}</p> : null}
            <p className="text-white/90">{t('waitingText')}</p>
            <p className="text-sm text-white/80">{t('waitingSince', { time: formatDateTime(visit.createdAt) })}</p>
            <Button variant="secondary" className="h-11 bg-white text-brand-800 hover:bg-white/90" onClick={() => void leave()} disabled={leaving}>
              <LogOut aria-hidden /> {t('leaveQueue')}
            </Button>
          </section>
        ) : null}

        {visit?.status === 'in_call' ? (
          <section className="space-y-3">
            <Notice tone="success">{visit.doctor?.name ? t('doctorReadyName', { name: visit.doctor.name }) : t('doctorReady')}</Notice>
            <VideoCall join={joinCall} autoStart title={t('callTitle')} />
            <p className="text-sm text-muted-foreground">{t('callHint')}</p>
          </section>
        ) : null}

        {visit?.status === 'completed' ? (
          <section className="space-y-4 rounded-3xl border border-border/70 bg-card p-6 shadow-[var(--shadow-card)]" aria-live="polite">
            <p className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <CheckCircle2 className="size-6 text-emerald-600" aria-hidden /> {t('doneTitle')}
            </p>
            {visit.doctor?.name ? <p className="text-sm text-muted-foreground">{t('doneWith', { name: visit.doctor.name })}</p> : null}
            {visit.outcome ? (
              <div className="space-y-2 rounded-2xl bg-brand-50/70 p-4">
                <p className="font-semibold text-brand-900">{t(`outcome_${visit.outcome.kind}` as 'outcome_advice')}</p>
                <p className="whitespace-pre-wrap text-sm text-slate-800">{visit.outcome.message}</p>
              </div>
            ) : null}
            {action === 'emergency' ? (
              <div role="alert" className="space-y-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900">
                <p className="font-semibold">{t('urgentTitle')}</p>
                <p className="text-sm">{t('urgentText')}</p>
                <div className="flex flex-wrap gap-2">
                  <CallEmergencyButton className="h-11" />
                  {!link ? (
                    <Button asChild variant="outline" className="h-11">
                      <Link href="/patient/emergency"><Siren aria-hidden /> {t('openEmergency')}</Link>
                    </Button>
                  ) : null}
                </div>
              </div>
            ) : null}
            {link ? (
              <Notice tone="info">
                <span className="inline-flex items-center gap-2"><Smartphone className="size-4" aria-hidden /> {t('backToApp')}</span>
              </Notice>
            ) : (
              <div className="flex flex-wrap gap-2">
                {action === 'treatment' && visit.outcome?.treatmentRequestId ? (
                  <Button asChild className="h-11">
                    <Link href={`/patient/treatment-requests/${visit.outcome.treatmentRequestId}`}><Pill aria-hidden /> {t('openRequest')}</Link>
                  </Button>
                ) : null}
                {action === 'book' ? (
                  <Button asChild className="h-11">
                    <Link href="/patient/search"><CalendarPlus aria-hidden /> {t('bookVisit')}</Link>
                  </Button>
                ) : null}
              </div>
            )}
          </section>
        ) : null}

        {visit?.status === 'left' ? (
          <section className="space-y-3 rounded-3xl border border-border/70 bg-card p-6 shadow-[var(--shadow-card)]">
            <p className="text-foreground">{t('leftText')}</p>
            {!link ? (
              <Button asChild className="h-11">
                <Link href="/patient/screening"><Video aria-hidden /> {t('joinAgain')}</Link>
              </Button>
            ) : null}
          </section>
        ) : null}

        <p className="text-xs text-muted-foreground">{t('notEmergency')}</p>
      </main>
    </div>
  );
}
