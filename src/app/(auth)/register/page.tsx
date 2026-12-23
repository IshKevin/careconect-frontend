'use client';

import Link from 'next/link';
import { RegisterForm } from '@/components/Auth/RegisterForm';
import { AuthShell } from '@/components/Auth/AuthShell';
import { PORTAL } from '@/lib/portal';
import { useT } from '@/i18n/I18nProvider';
import auth from '@/i18n/messages/auth';
import common from '@/i18n/messages/common';

export default function RegisterPage() {
  const t = useT(auth);
  const tc = useT(common);
  return (
    <AuthShell
      title={t('registerTitle')}
      subtitle={
        <>
          {t('alreadyRegistered')}{' '}
          <Link href="/login" className="font-medium text-brand-700 hover:underline">
            {tc('signIn')}
          </Link>
        </>
      }
      footer={
        <p className="text-center text-xs text-slate-500">
          {t('agreeStart')}{' '}
          <Link href="/terms" className="underline underline-offset-4 hover:text-slate-700">{t('agreeTerms')}</Link> {t('agreeAnd')}{' '}
          <Link href="/privacy" className="underline underline-offset-4 hover:text-slate-700">{t('agreePrivacy')}</Link>.
        </p>
      }
    >
      {PORTAL === 'app' ? (
        <div className="mb-5 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-3 text-sm text-brand-900">
          {t('noEmailRegister')}{' '}
          <Link href="/login" className="font-semibold underline underline-offset-4">{t('noEmailRegisterLink')}</Link>
        </div>
      ) : null}
      <RegisterForm />
    </AuthShell>
  );
}
