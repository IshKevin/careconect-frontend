'use client';

import { useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { ReasonAction, day, field, runWith, when } from '@/components/clinical/shared';
import { useClinicalMutation, useCredentialsForReview } from '@/hooks/useClinical';
import { reviewCredential } from '@/lib/api/clinical';
import { CREDENTIAL_LABEL, type CredentialForReview } from '@/types/clinical';

// CL02: check each credential with the issuing council, then record the result here. Verifying a
// doctor's medical licence switches their doctor profile on; revoking takes effect at once.

export default function CredentialReviewPage() {
  const [status, setStatus] = useState<'pending' | 'all'>('pending');
  const { data, isLoading, error } = useCredentialsForReview(status);
  return (
    <div className="space-y-6">
      <PageHeader title="Professional credentials" description="Check each one with the issuing council before verifying it. You cannot review your own." />
      <div className="flex gap-2">
        <Button size="sm" variant={status === 'pending' ? 'default' : 'outline'} onClick={() => setStatus('pending')}>Waiting for review</Button>
        <Button size="sm" variant={status === 'all' ? 'default' : 'outline'} onClick={() => setStatus('all')}>All</Button>
      </div>
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      <Section title={status === 'pending' ? 'Waiting for review' : 'All credentials'}>
        {isLoading ? (
          <Loading rows={3} />
        ) : !data?.length ? (
          <Empty icon={BadgeCheck}>Nothing to review.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {data.map((c) => <CredentialRow key={c.credentialId} c={c} />)}
          </ul>
        )}
      </Section>
    </div>
  );
}

function CredentialRow({ c }: { c: CredentialForReview }) {
  const review = useClinicalMutation((input: { decision: 'verified' | 'rejected' | 'revoked'; notes?: string; expiresOn?: string }) => reviewCredential(c.credentialId, input));
  const isLicence = c.kind === 'medical_licence' || c.kind === 'nursing_licence';
  const [expiresOn, setExpiresOn] = useState(c.expiresOn ?? '');
  return (
    <li className="space-y-2 py-3 text-sm first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge value={c.status} />
        <span className="font-medium text-slate-900">{c.name || c.email}</span>
        <span className="text-xs capitalize text-muted-foreground">{c.userType} · {c.email}</span>
      </div>
      <dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-0.5 text-sm">
        <dt className="text-muted-foreground">Credential</dt><dd>{CREDENTIAL_LABEL[c.kind]}</dd>
        <dt className="text-muted-foreground">Number</dt><dd className="font-mono">{c.number}</dd>
        <dt className="text-muted-foreground">Issued by</dt><dd>{c.issuer}</dd>
        <dt className="text-muted-foreground">Dates</dt><dd>issued {day(c.issuedOn)} · expires {day(c.expiresOn)}</dd>
        {c.details ? <><dt className="text-muted-foreground">Details</dt><dd>{c.details}</dd></> : null}
        <dt className="text-muted-foreground">Submitted</dt><dd>{when(c.submittedAt)}</dd>
        {c.reviewedAt ? <><dt className="text-muted-foreground">Reviewed</dt><dd>{when(c.reviewedAt)}{c.reviewNotes ? ` · ${c.reviewNotes}` : ''}</dd></> : null}
      </dl>
      <div className="flex flex-wrap items-start gap-2">
        {c.status === 'pending' ? (
          <>
            <ReasonAction
              label="Verify"
              prompt="Notes"
              optional
              variant="default"
              onSubmit={(n) => runWith(review.mutateAsync({ decision: 'verified', notes: n || undefined, expiresOn: expiresOn || undefined }), 'Verified')}
            >
              {isLicence ? (
                <label className="block space-y-1 text-sm">
                  <span className="font-medium text-slate-700">Licence expiry date{c.expiresOn ? '' : ' (required)'}</span>
                  <input type="date" className={field} value={expiresOn} onChange={(e) => setExpiresOn(e.target.value)} />
                </label>
              ) : null}
            </ReasonAction>
            <ReasonAction label="Reject" prompt="Why is it rejected?" variant="ghost" onSubmit={(n) => runWith(review.mutateAsync({ decision: 'rejected', notes: n }), 'Rejected')} />
          </>
        ) : null}
        {c.status === 'verified' ? (
          <ReasonAction label="Revoke" prompt="Why is it revoked?" variant="destructive" onSubmit={(n) => runWith(review.mutateAsync({ decision: 'revoked', notes: n }), 'Revoked')} />
        ) : null}
      </div>
    </li>
  );
}
