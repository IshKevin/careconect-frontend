'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CalendarDays, Eye, HeartPulse, Phone, ShieldCheck, SlidersHorizontal, Video, UserRoundCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ErrorState, Loading, Notice, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { useConsents, useSetConsent } from '@/hooks/usePatientHealth';
import { useEmergencyNumber } from '@/hooks/useEmergency';
import { useI18n, useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/privacy';
import common from '@/i18n/messages/common';

// PA01: what IsanoMed is, what it is not, and the steps to get going. Ends with the privacy notice
// (required) and the video consultation agreement (optional, asked again before a first call).
// The notice and consent descriptions come from the server and are shown as they are.

type Key = keyof typeof text.en;
const STEPS: { icon: typeof Phone; title: Key; text: Key; href: string }[] = [
  { icon: UserRoundCheck, title: 'stepProfileTitle', text: 'stepProfileText', href: '/patient/profile' },
  { icon: Phone, title: 'stepContactTitle', text: 'stepContactText', href: '/patient/emergency-contacts' },
  { icon: CalendarDays, title: 'stepBookTitle', text: 'stepBookText', href: '/patient/search' },
  { icon: HeartPulse, title: 'stepTrackTitle', text: 'stepTrackText', href: '/patient/measurements' },
];

const linkButton =
  'inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium text-brand-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export default function WelcomePage() {
  const t = useT(text);
  const tc = useT(common);
  const { lang } = useI18n();
  const router = useRouter();
  const { number } = useEmergencyNumber();
  const { data: consents, isLoading, error, refetch } = useConsents();
  const setConsent = useSetConsent();
  const [readNotice, setReadNotice] = useState(false);
  const [video, setVideo] = useState(true);

  const privacy = consents?.find((c) => c.purpose === 'privacy_notice');
  const telemedicine = consents?.find((c) => c.purpose === 'telemedicine');
  const done = privacy?.status === 'granted' && !privacy.needsReview;

  const finish = async () => {
    try {
      await setConsent.mutateAsync({ purpose: 'privacy_notice', decision: 'granted' });
      if (video && telemedicine?.status !== 'granted') await setConsent.mutateAsync({ purpose: 'telemedicine', decision: 'granted' });
      toast.success(t('allSet'));
      router.push('/patient');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title={t('welcomeTitle')} description={t('welcomeDescription')} />

      <Notice tone="warning">
        <p>
          <strong>{t('notEmergencyTitle')}</strong> {t('notEmergencyText', { number })}
        </p>
        <a
          className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg bg-destructive px-4 font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          href={`tel:${number}`}
        >
          <Phone className="size-4" aria-hidden /> {t('callNumber', { number })}
        </a>
      </Notice>

      <Section title={t('whatItDoes')}>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          <li>{t('doesBook')}</li>
          <li>{t('doesRecord')}</li>
          <li>{t('doesPay')}</li>
        </ul>
        <h4 className="mt-5 text-sm font-semibold text-slate-900">{t('whatItCannot')}</h4>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          <li>{t('cannotDiagnose')}</li>
          <li>{t('cannotExamine')}</li>
          <li>{t('cannotWatch')}</li>
        </ul>
      </Section>

      <Section title={t('gettingStarted')}>
        <ol className="grid gap-3 sm:grid-cols-2">
          {STEPS.map(({ icon: Icon, title, text: body, href }, i) => (
            <li key={title}>
              <Link
                href={href}
                className="flex h-full gap-3 rounded-xl border border-border p-4 transition hover:border-brand-200 hover:bg-brand-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="size-4" aria-hidden /></span>
                <span>
                  <span className="block text-xs font-medium text-brand-700">{t('stepNumber', { number: i + 1 })}</span>
                  <span className="block text-sm font-medium text-slate-900">{t(title)}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{t(body)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </Section>

      <Section title={t('yourInformation')} description={privacy ? t('noticeVersion', { version: privacy.currentVersion }) : undefined}>
        {isLoading ? (
          <Loading rows={2} />
        ) : !privacy ? (
          <ErrorState error={error} message={error ? undefined : t('noticeLoadFailed')} onRetry={() => refetch()} />
        ) : (
          <div className="space-y-4 text-sm text-slate-700">
            {lang !== 'en' ? <p className="text-xs text-muted-foreground">{tc('onlyInEnglish')}</p> : null}
            <p>{privacy.description}</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>{t('infoWhoSees')}</li>
              <li>{t('infoLogged')}</li>
              <li>{t('infoChoices')}</li>
            </ul>
            <div className="flex flex-wrap gap-2">
              <Link className={linkButton} href="/patient/access-history"><Eye className="size-4" aria-hidden /> {t('openAccessHistory')}</Link>
              <Link className={linkButton} href="/patient/consents"><SlidersHorizontal className="size-4" aria-hidden /> {t('openConsents')}</Link>
            </div>
            {done ? (
              <Notice tone="success">{t('noticeReadOn', { date: formatDate(privacy.recordedAt) })}</Notice>
            ) : (
              <>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
                  <input type="checkbox" className="mt-0.5 size-5" checked={readNotice} onChange={(e) => setReadNotice(e.target.checked)} />
                  <span>{t('iHaveRead')}</span>
                </label>
                {telemedicine?.status !== 'granted' ? (
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
                    <input type="checkbox" className="mt-0.5 size-5" checked={video} onChange={(e) => setVideo(e.target.checked)} />
                    <span>
                      <span className="flex items-center gap-1.5 font-medium text-slate-900"><Video className="size-4" aria-hidden /> {t('agreeVideo')}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {telemedicine?.description} {t('videoOptional')}
                      </span>
                    </span>
                  </label>
                ) : null}
                <Button size="lg" onClick={finish} disabled={!readNotice || setConsent.isPending}>
                  <ShieldCheck className="size-4" aria-hidden /> {setConsent.isPending ? tc('saving') : tc('continue')}
                </Button>
              </>
            )}
          </div>
        )}
      </Section>
    </div>
  );
}
