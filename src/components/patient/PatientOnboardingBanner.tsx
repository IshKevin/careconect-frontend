'use client';

import { usePathname } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthHooks } from '@/hooks/useAuth';
import { useConsents } from '@/hooks/usePatientHealth';
import { PortalLink } from '@/components/ui/PortalLink';
import { useT } from '@/i18n/I18nProvider';
import navText from '@/i18n/messages/nav';

// PA01: until a patient has read the privacy notice (or when its wording changed), every patient
// page shows a link to the welcome page.
function Banner() {
  const t = useT(navText);
  const pathname = usePathname();
  const { data } = useConsents();
  const privacy = data?.find((c) => c.purpose === 'privacy_notice');
  if (!privacy || pathname === '/patient/welcome') return null;
  const missing = privacy.status !== 'granted';
  if (!missing && !privacy.needsReview) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-100 bg-brand-50/70 px-4 py-2.5 text-sm text-slate-800 sm:px-6 lg:px-8">
      <span className="flex items-center gap-2">
        <Sparkles className="size-4 shrink-0 text-brand-600" aria-hidden />
        {missing ? t('onboardingWelcome') : t('onboardingChanged')}
      </span>
      <Button size="sm" asChild>
        <PortalLink href="/patient/welcome">{missing ? t('onboardingStart') : t('onboardingRead')}</PortalLink>
      </Button>
    </div>
  );
}

export default function PatientOnboardingBanner() {
  const { user } = useAuthHooks();
  return user?.userType === 'patient' ? <Banner /> : null;
}
