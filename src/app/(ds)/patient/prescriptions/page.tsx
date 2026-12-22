'use client';

import { Pill } from 'lucide-react';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { day, when } from '@/components/clinical/shared';
import { itemLine } from '@/components/clinical/PrescriptionsSection';
import { useMyPrescriptions } from '@/hooks/useClinical';
import { SendToPharmacy } from '@/components/pharmacy-lab/SendToPharmacy';

// CL12/CL13: the patient's signed (and cancelled) prescriptions. A pharmacy checks the code to
// confirm the prescription is genuine.

export default function MyPrescriptionsPage() {
  const { data, isLoading, error } = useMyPrescriptions();
  return (
    <div className="space-y-6">
      <PageHeader title="Prescriptions" description="Prescriptions your doctors signed. Show the code at the pharmacy." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      {isLoading ? (
        <Loading rows={3} />
      ) : !data?.length ? (
        <Section title="Prescriptions"><Empty icon={Pill}>You have no prescriptions.</Empty></Section>
      ) : (
        data.map((p) => {
          const expired = p.status === 'signed' && p.validUntil && new Date(p.validUntil).getTime() < Date.now();
          return (
            <Section
              key={p.prescriptionId}
              title={<span className="flex flex-wrap items-center gap-2">From {p.prescriber.name ?? 'your doctor'} <StatusBadge value={expired ? 'expired' : p.status} /></span>}
              description={`Signed ${when(p.signedAt)}${p.validUntil ? ` · valid until ${day(p.validUntil)}` : ''}`}
            >
              <div className="space-y-3 text-sm">
                {p.status === 'cancelled' ? <Notice tone="warning">Cancelled {when(p.cancelledAt)}: {p.cancelReason}. Do not use it.</Notice> : null}
                {p.integrity === 'tampered' ? <Notice tone="error">This prescription failed its safety check. Do not use it; contact your doctor.</Notice> : null}
                <ul className="list-disc space-y-1 pl-5">
                  {p.items.map((i, k) => (
                    <li key={k}>
                      {itemLine(i)}
                      {i.instructions ? <span className="block text-muted-foreground">{i.instructions}</span> : null}
                    </li>
                  ))}
                </ul>
                {p.notes ? <p className="text-slate-700">{p.notes}</p> : null}
                {p.verificationCode && p.status === 'signed' && !expired ? (
                  <p>
                    Code for the pharmacy: <span className="rounded-lg bg-slate-100 px-3 py-1 font-mono text-base font-semibold tracking-widest">{p.verificationCode}</span>
                  </p>
                ) : null}
                {p.status === 'signed' && !expired && p.integrity !== 'tampered' ? <SendToPharmacy prescriptionId={p.prescriptionId} /> : null}
              </div>
            </Section>
          );
        })
      )}
    </div>
  );
}
