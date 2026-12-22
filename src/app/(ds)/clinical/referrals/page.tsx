'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRightLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { ReasonAction, runWith, useRole, when } from '@/components/clinical/shared';
import { referralTarget } from '@/components/clinical/ReferralsSection';
import { useClinicalMutation, useIncomingReferrals, useOutgoingReferrals } from '@/hooks/useClinical';
import { finishReferral, respondToReferral } from '@/lib/api/clinical';
import type { Referral } from '@/types/clinical';

// CL14: referrals waiting for me (by name, my facility or my specialty) and the ones I sent.
// Accepting puts me on the patient's care team and opens a case.

export default function ReferralsPage() {
  const { isDoctor } = useRole();
  const [tab, setTab] = useState<'incoming' | 'outgoing'>('incoming');
  const incoming = useIncomingReferrals(isDoctor && tab === 'incoming');
  const outgoing = useOutgoingReferrals(tab === 'outgoing');
  const q = tab === 'incoming' ? incoming : outgoing;

  if (!isDoctor) {
    return (
      <div className="space-y-6">
        <PageHeader title="Referrals" />
        <Notice tone="info">Referrals are sent and accepted by doctors.</Notice>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Referrals" description="Refer a patient from their case or record." />
      <div className="flex gap-2">
        <Button size="sm" variant={tab === 'incoming' ? 'default' : 'outline'} onClick={() => setTab('incoming')}>For me</Button>
        <Button size="sm" variant={tab === 'outgoing' ? 'default' : 'outline'} onClick={() => setTab('outgoing')}>Sent by me</Button>
      </div>
      {q.error ? <Notice tone="error">{errorText(q.error)}</Notice> : null}
      <Section title={tab === 'incoming' ? 'Waiting for an answer' : 'Sent'}>
        {q.isLoading ? (
          <Loading rows={3} />
        ) : !q.data?.length ? (
          <Empty icon={ArrowRightLeft}>{tab === 'incoming' ? 'No referrals are waiting for you.' : 'You have not sent any referrals.'}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {q.data.map((r) => <ReferralRow key={r.referralId} r={r} tab={tab} />)}
          </ul>
        )}
      </Section>
    </div>
  );
}

function ReferralRow({ r, tab }: { r: Referral; tab: 'incoming' | 'outgoing' }) {
  const { userId } = useRole();
  const respond = useClinicalMutation((input: { decision: 'accepted' | 'declined'; note?: string }) => respondToReferral(r.referralId, input));
  const finish = useClinicalMutation((input: { outcome: 'completed' | 'cancelled'; note?: string }) => finishReferral(r.referralId, input));
  return (
    <li className="space-y-2 py-3 text-sm first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge value={r.status} />
        <StatusBadge value={r.urgency} />
        {tab === 'outgoing' ? <span className="font-medium text-slate-900">{r.patientName ?? 'Patient'} → {referralTarget(r)}</span> : (
          <span className="font-medium text-slate-900">From {r.from.name ?? '—'}{r.from.facility ? ` (${r.from.facility})` : ''} · to {referralTarget(r)}</span>
        )}
        <span className="text-xs text-muted-foreground">{when(r.createdAt)}</span>
      </div>
      <p className="whitespace-pre-wrap text-slate-700">{r.reason}</p>
      {tab === 'incoming' ? <p className="text-xs text-muted-foreground">The patient’s details are shown once you accept.</p> : null}
      {r.responseNote ? <p className="text-xs text-muted-foreground">{r.respondedBy?.name ?? 'Response'}: {r.responseNote}</p> : null}
      <div className="flex flex-wrap items-start gap-2">
        {tab === 'incoming' && r.status === 'sent' ? (
          <>
            <ReasonAction label="Accept" prompt="Note" optional variant="default" onSubmit={(n) => runWith(respond.mutateAsync({ decision: 'accepted', note: n || undefined }), 'Referral accepted. A case is open for you.')} />
            <ReasonAction label="Decline" prompt="Why are you declining?" variant="ghost" onSubmit={(n) => runWith(respond.mutateAsync({ decision: 'declined', note: n }), 'Referral declined')} />
          </>
        ) : null}
        {r.status === 'accepted' && r.respondedBy?.userId === userId ? (
          <ReasonAction label="Mark completed" prompt="Outcome note" optional variant="default" onSubmit={(n) => runWith(finish.mutateAsync({ outcome: 'completed', note: n || undefined }), 'Referral completed')} />
        ) : null}
        {tab === 'outgoing' && (r.status === 'sent' || r.status === 'accepted') ? (
          <ReasonAction label="Cancel referral" prompt="Reason" optional variant="ghost" onSubmit={(n) => runWith(finish.mutateAsync({ outcome: 'cancelled', note: n || undefined }), 'Referral cancelled')} />
        ) : null}
        {r.caseId && tab === 'outgoing' ? <Link className="text-xs font-medium text-brand-700 underline" href={`/clinical/cases/${r.caseId}`}>Open case</Link> : null}
      </div>
    </li>
  );
}
