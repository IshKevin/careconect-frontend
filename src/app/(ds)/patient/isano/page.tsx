'use client';

import type { ComponentType } from 'react';
import Link from 'next/link';
import { Activity, Camera, ClipboardCheck, MessagesSquare, ShieldOff, Siren, Smartphone, Stethoscope, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Hero, Loading, Section } from '@/components/dashboard/common';
import { AiChip } from '@/components/ai/AiChip';
import { AiConsentCard } from '@/components/ai/AiConsent';
import { CallEmergencyButton } from '@/components/emergency/CallEmergency';
import { IsanoAvatar } from '@/components/patient/IsanoAvatar';
import { RequestStatus } from '@/components/patient/IsanoStatus';
import { PlanNotice } from '@/components/patient/PlanNotice';
import { SeeDoctorNow } from '@/components/patient/SeeDoctorNow';
import { useMyTreatmentRequests } from '@/hooks/useIsano';
import { useEmergencyNumber } from '@/hooks/useEmergency';
import { formatDate, formatDateTime } from '@/i18n/format';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/isano';
import type { TreatmentRequest } from '@/lib/api/isano';

// "Talk to Isano": what the patient's AI health companion is and does, that sessions happen in the
// IsanoMed mobile app, and the patient's treatment requests (read-only here; answering a doctor's
// question happens in the app). Isano prepares a request; a doctor decides. Emergencies: SOS / the
// emergency number setting.

type Feature = { title: string; body: string; icon: ComponentType<{ className?: string }>; tone: string };

export default function IsanoPage() {
  const t = useT(text);
  const { number } = useEmergencyNumber();
  const requests = useMyTreatmentRequests();
  const list = [...(requests.data ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const features: Feature[] = [
    { title: t('doTrackTitle'), body: t('doTrackText'), icon: Activity, tone: 'bg-emerald-50 text-emerald-700' },
    { title: t('doPhotoTitle'), body: t('doPhotoText'), icon: Camera, tone: 'bg-sky-50 text-sky-700' },
    { title: t('doTalkTitle'), body: t('doTalkText'), icon: MessagesSquare, tone: 'bg-brand-50 text-brand-700' },
    { title: t('doRequestTitle'), body: t('doRequestText'), icon: Stethoscope, tone: 'bg-violet-50 text-violet-700' },
  ];

  return (
    <div className="space-y-6">
      <Hero
        eyebrow={<><Smartphone className="size-3.5" aria-hidden /> {t('eyebrow')}</>}
        title={
          <span className="flex items-center gap-3">
            <IsanoAvatar className="size-12 rounded-full ring-2 ring-white/40" />
            {t('title')}
          </span>
        }
        description={t('intro')}
      >
        <div className="flex flex-col gap-3 rounded-2xl bg-white/12 p-4 ring-1 ring-white/20 backdrop-blur-sm sm:flex-row sm:items-center">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/20"><Smartphone className="size-6" aria-hidden /></span>
          <div className="min-w-0">
            <p className="text-lg font-semibold text-white">{t('inAppTitle')}</p>
            <p className="text-sm text-white/90">{t('inAppText')}</p>
          </div>
        </div>
      </Hero>

      <section aria-labelledby="isano-does" className="space-y-3">
        <h2 id="isano-does" className="text-lg font-semibold text-foreground">{t('doesTitle')}</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {features.map(({ title, body, icon: Icon, tone }) => (
            <li key={title} className="flex gap-3 rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-card)]">
              <span className={`grid size-11 shrink-0 place-items-center rounded-full ${tone}`}><Icon className="size-5" aria-hidden /></span>
              <div className="min-w-0">
                <h3 className="font-semibold text-foreground">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 lg:grid-cols-5">
        <section aria-labelledby="isano-not" className="rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-card)] lg:col-span-3">
          <h2 id="isano-not" className="flex items-center gap-2 text-base font-semibold text-foreground">
            <ShieldOff className="size-5 text-slate-500" aria-hidden /> {t('notTitle')}
          </h2>
          <ul className="mt-3 grid gap-2 text-sm text-foreground sm:grid-cols-2">
            {[t('notDoctor'), t('notDiagnose'), t('notMedicine'), t('notAlone')].map((line) => (
              <li key={line} className="flex items-start gap-2 rounded-xl bg-muted/60 px-3 py-2.5">
                <X className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden /> {line}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="isano-sos" className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 p-5 lg:col-span-2">
          <div>
            <h2 id="isano-sos" className="flex items-center gap-2 text-base font-semibold text-rose-900"><Siren className="size-5" aria-hidden /> {t('sosTitle')}</h2>
            <p className="mt-1 text-sm text-rose-900">{t('sosText', { number })}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="destructive"><Link href="/patient/emergency"><Siren aria-hidden /> {t('sosButton')}</Link></Button>
            <CallEmergencyButton className="bg-card text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100" />
          </div>
        </section>
      </div>

      <SeeDoctorNow compact />

      <AiConsentCard />

      <Section title={t('requestsTitle')} description={t('requestsHint')}>
        {requests.isLoading ? (
          <Loading rows={2} />
        ) : requests.isError ? (
          <ErrorState error={requests.error} message={t('requestsFailed')} onRetry={() => void requests.refetch()} />
        ) : !list.length ? (
          <Empty icon={ClipboardCheck}>{t('requestsNone')}</Empty>
        ) : (
          <ul className="space-y-3">
            {list.map((r) => <RequestItem key={r.requestId} r={r} />)}
          </ul>
        )}
      </Section>
    </div>
  );
}

function RequestItem({ r }: { r: TreatmentRequest }) {
  const t = useT(text);
  const lastQuestion = [...r.thread].reverse().find((m) => m.from === 'doctor');
  return (
    <li className="space-y-2 rounded-2xl border border-border/70 p-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-foreground">{t('sentOn', { date: formatDate(r.createdAt, 'medium') })}</span>
        <RequestStatus status={r.status} />
        {r.doctor?.name ? <span className="text-xs text-muted-foreground">{t('doctor', { name: r.doctor.name })}</span> : null}
        <Link href={`/patient/treatment-requests/${r.requestId}`} className="ml-auto text-sm font-semibold text-brand-700 hover:underline">{t('openRequest')}</Link>
      </div>
      <PlanNotice request={r} compact />
      {r.summary?.text ? (
        <div className="space-y-1">
          {r.summary.ai ? <AiChip short /> : null}
          <p className="whitespace-pre-wrap text-sm text-slate-700">{r.summary.text}</p>
        </div>
      ) : null}
      {r.patientNote ? <p className="text-sm text-slate-700"><span className="font-medium">{t('yourNote')}</span> {r.patientNote}</p> : null}
      {r.status === 'waiting_for_patient' && lastQuestion ? (
        <div className="rounded-xl bg-violet-50 px-3 py-2 text-sm text-violet-900">
          <p className="font-medium">{t('doctorAsks')}</p>
          <p className="whitespace-pre-wrap">{lastQuestion.text}</p>
          <p className="mt-1 text-xs">{t('answerInApp')}</p>
        </div>
      ) : null}
      {r.decision ? (
        <p className="text-sm text-slate-700">
          <span className="font-medium">{t('decision', { date: formatDateTime(r.decision.at) })}</span> {r.decision.note ?? ''}
        </p>
      ) : null}
    </li>
  );
}
