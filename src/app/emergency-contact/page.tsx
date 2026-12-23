'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Notice, errorText } from '@/components/dashboard/common';
import { AuthShell } from '@/components/Auth/AuthShell';
import { lookupContactInvitation, respondToContactInvitation } from '@/lib/api/patient-health';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/emergencyContacts';
import common from '@/i18n/messages/common';

// PA05: the page an emergency contact opens from their email. No account needed: the link's
// token is the only credential, and it works once.

type Invitation = { contactName: string; patientFirstName: string; relationship: string | null };

function EmergencyContactInner() {
  const t = useT(text);
  const tc = useT(common);
  const token = useSearchParams().get('token') ?? '';
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [result, setResult] = useState<'confirm' | 'decline' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!/^[a-f0-9]{64}$/.test(token)) {
      setError(t('linkIncomplete'));
      return;
    }
    lookupContactInvitation(token)
      .then(setInvitation)
      .catch((err) => setError(errorText(err, t('linkInvalid'))));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- look the link up once per token, not again when the language changes
  }, [token]);

  const answer = async (decision: 'confirm' | 'decline') => {
    setBusy(true);
    try {
      await respondToContactInvitation(token, decision);
      setResult(decision);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title={t('publicTitle')}>
      <div className="space-y-5 text-sm text-slate-700">
        {error ? <Notice tone="error">{error}</Notice> : null}
        {result === 'confirm' ? <Notice tone="success">{t('confirmedThanks', { name: invitation?.patientFirstName })}</Notice> : null}
        {result === 'decline' ? <Notice tone="info">{t('declinedNotice', { name: invitation?.patientFirstName })}</Notice> : null}
        {invitation && !result ? (
          <>
            <p>
              {invitation.relationship
                ? t('invitationHelloRelationship', { contact: invitation.contactName, patient: invitation.patientFirstName, relationship: invitation.relationship })
                : t('invitationHello', { contact: invitation.contactName, patient: invitation.patientFirstName })}
            </p>
            <p>{t('invitationExplain')}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="flex-1" disabled={busy} onClick={() => answer('confirm')}>{tc('confirm')}</Button>
              <Button size="lg" className="flex-1 whitespace-normal" variant="outline" disabled={busy} onClick={() => answer('decline')}>{t('dontKnow')}</Button>
            </div>
          </>
        ) : null}
        {!invitation && !error ? <p className="text-slate-500" role="status">{t('checkingLink')}</p> : null}
      </div>
    </AuthShell>
  );
}

export default function EmergencyContactPage() {
  const tc = useT(common);
  return (
    <Suspense fallback={<p className="p-6 text-sm text-slate-500">{tc('loading')}</p>}>
      <EmergencyContactInner />
    </Suspense>
  );
}
