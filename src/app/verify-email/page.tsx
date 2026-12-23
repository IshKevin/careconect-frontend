'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Notice, errorText } from '@/components/dashboard/common';
import { AuthShell } from '@/components/Auth/AuthShell';
import { confirmEmailVerification } from '@/lib/api/verification';
import { useT } from '@/i18n/I18nProvider';
import auth from '@/i18n/messages/auth';
import common from '@/i18n/messages/common';

function VerifyEmailInner() {
  const t = useT(auth);
  const params = useSearchParams();
  const token = params.get('token');
  const [state, setState] = useState<'checking' | 'done' | 'failed'>('checking');
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setState('failed');
      setMessage(t('verifyIncomplete'));
      return;
    }
    confirmEmailVerification(token)
      .then(() => setState('done'))
      .catch((err) => {
        setState('failed');
        setMessage(errorText(err, t('verifyInvalid')));
      });
  }, [token, t]);

  return (
    <AuthShell title={t('verifyTitle')}>
      <div className="space-y-6">
      {state === 'checking' ? <p className="text-sm text-slate-500">{t('verifyChecking')}</p> : null}
      {state === 'done' ? (
        <Notice tone="success">{t('verifyDone')}</Notice>
      ) : null}
      {state === 'failed' ? (
        <Notice tone="error">
          {message} {t('verifyNewLink')}
        </Notice>
      ) : null}
      <Button asChild size="lg" className="w-full"><Link href="/login">{t('goToSignIn')}</Link></Button>
      </div>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  const tc = useT(common);
  return (
    <Suspense fallback={<p className="p-6 text-sm text-slate-500">{tc('loading')}</p>}>
      <VerifyEmailInner />
    </Suspense>
  );
}
