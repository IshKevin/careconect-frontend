'use client';

import { useCallback, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';
import EmailVerificationBanner from '@/components/dashboard/EmailVerificationBanner';
import MaintenanceBanner from '@/components/layout/MaintenanceBanner';
import OfflineBanner from '@/components/layout/OfflineBanner';
import TextSize from '@/components/patient/TextSize';
import PatientOnboardingBanner from '@/components/patient/PatientOnboardingBanner';
import { LanguagePreferenceSync } from '@/i18n/useLanguage';
import { FeaturePaymentDialog } from '@/components/billing/FeaturePaymentDialog';
import { useT } from '@/i18n/I18nProvider';
import navText from '@/i18n/messages/nav';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const t = useT(navText);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <div className="flex min-h-dvh bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow">
        {t('skipToContent')}
      </a>
      <Sidebar open={menuOpen} onClose={closeMenu} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <OfflineBanner />
        <MaintenanceBanner />
        <EmailVerificationBanner />
        <PatientOnboardingBanner />
        <TextSize />
        <LanguagePreferenceSync />
        <FeaturePaymentDialog />
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
