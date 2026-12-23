'use client';

import Link from 'next/link';
import { AuthForm } from '@/components/Auth/AuthForm';
import { AppSignIn } from '@/components/Auth/AppSignIn';
import { AuthShell } from '@/components/Auth/AuthShell';
import { PORTAL } from '@/lib/portal';
import { PORTAL_NAME, portalHost, portalUrl } from '@/lib/portals';
import { useT } from '@/i18n/I18nProvider';
import auth from '@/i18n/messages/auth';

export default function LoginPage() {
  const t = useT(auth);
  return (
    <AuthShell
      title={t('welcomeBack')}
      subtitle={
        <>
          {PORTAL === 'app' ? (
            <>
              {t('newToIsanoMed')}{' '}
              <Link href="/register" className="font-medium text-brand-700 hover:underline">
                {t('createAnAccount')}
              </Link>
            </>
          ) : (
            <>
              {t('staffSignInElsewhere', { portal: PORTAL_NAME[PORTAL] })}{' '}
              <a href={portalUrl('app', '/login')} className="font-medium text-brand-700 hover:underline">
                {portalHost('app')}
              </a>
            </>
          )}
        </>
      }
    >
      {/* Patients and sponsors: mobile number first; staff portals keep email and password. */}
      {PORTAL === 'app' ? <AppSignIn /> : <AuthForm type="login" />}
      <div className="mt-4 text-right">
        <Link href="/forgot-password" className="inline-block py-2 text-sm font-medium text-brand-700 hover:underline">
          {t('forgotPassword')}
        </Link>
      </div>
    </AuthShell>
  );
}
