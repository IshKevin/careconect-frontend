'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Notice, errorText } from '@/components/dashboard/common';
import { AuthShell } from '@/components/Auth/AuthShell';
import { lookupContactInvitation, respondToContactInvitation } from '@/lib/api/patient-health';

// PA05: the page an emergency contact opens from their email. No account needed: the link's
// token is the only credential, and it works once.

type Invitation = { contactName: string; patientFirstName: string; relationship: string | null };

function EmergencyContactInner() {
  const token = useSearchParams().get('token') ?? '';
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [result, setResult] = useState<'confirm' | 'decline' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!/^[a-f0-9]{64}$/.test(token)) {
      setError('This link is incomplete. Open the link from your email again.');
      return;
    }
    lookupContactInvitation(token)
      .then(setInvitation)
      .catch((err) => setError(errorText(err, 'This link is invalid, already used or expired.')));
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
    <AuthShell title="Emergency contact">
      <div className="space-y-5 text-sm text-slate-700">
        {error ? <Notice tone="error">{error}</Notice> : null}
        {result === 'confirm' ? <Notice tone="success">Thank you. You are now a confirmed emergency contact for {invitation?.patientFirstName}.</Notice> : null}
        {result === 'decline' ? <Notice tone="info">You declined. {invitation?.patientFirstName} will see that you did not confirm, and you will not be contacted.</Notice> : null}
        {invitation && !result ? (
          <>
            <p>
              Hello {invitation.contactName}. <strong>{invitation.patientFirstName}</strong> added you as an emergency contact on IsanoMed
              {invitation.relationship ? ` (as their ${invitation.relationship})` : ''}.
            </p>
            <p>If you confirm, you may be contacted if they need help. You will not see their health record.</p>
            <div className="flex gap-3">
              <Button className="flex-1" disabled={busy} onClick={() => answer('confirm')}>Confirm</Button>
              <Button className="flex-1" variant="outline" disabled={busy} onClick={() => answer('decline')}>I don&apos;t know this person</Button>
            </div>
          </>
        ) : null}
        {!invitation && !error ? <p className="text-slate-500">Checking your link…</p> : null}
      </div>
    </AuthShell>
  );
}

export default function EmergencyContactPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-slate-500">Loading…</p>}>
      <EmergencyContactInner />
    </Suspense>
  );
}
