'use client';

import { Store } from 'lucide-react';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { ReasonAction } from '@/components/clinical/shared';
import { PATIENT_STATUS_TEXT, run, when, words } from '@/components/pharmacy-lab/shared';
import { useMyPharmacyOrders, usePLMutation } from '@/hooks/usePharmacyLab';
import * as PL from '@/lib/api/pharmacy-lab';

// PH01/PH02/PH08: prescriptions the patient sent to a pharmacy, and where each one is.

const AVAILABILITY_TEXT: Record<string, string> = { available: 'In stock', partial: 'Only part', unavailable: 'Not in stock' };

export default function MyPharmacyOrdersPage() {
  const orders = useMyPharmacyOrders();
  const cancel = usePLMutation(({ orderId, reason }: { orderId: string; reason?: string }) => PL.cancelMyPharmacyOrder(orderId, reason));

  return (
    <div className="space-y-6">
      <PageHeader title="My pharmacy orders" description="Prescriptions you sent to a pharmacy. Send one from the Prescriptions page." />
      {orders.error ? <Notice tone="error">{errorText(orders.error)}</Notice> : null}
      {orders.isLoading ? (
        <Loading rows={3} />
      ) : !orders.data?.length ? (
        <Section title="Orders"><Empty icon={Store}>You have not sent a prescription to a pharmacy.</Empty></Section>
      ) : (
        orders.data.map((o) => (
          <Section
            key={o.orderId}
            title={<span className="flex flex-wrap items-center gap-2">{o.pharmacy.name} <StatusBadge value={o.status} /></span>}
            description={`${PATIENT_STATUS_TEXT[o.status]} · ${o.fulfilment === 'delivery' ? `delivery to ${o.deliveryAddress ?? ''}${o.deliveryDistrict ? `, ${o.deliveryDistrict}` : ''}` : 'you collect it'}`}
          >
            <div className="space-y-4 text-sm">
              {o.pharmacy.address || o.pharmacy.contactPhone ? <p className="text-muted-foreground">{[o.pharmacy.address, o.pharmacy.contactPhone].filter(Boolean).join(' · ')}</p> : null}
              {o.decisionReason && (o.status === 'rejected' || o.status === 'cancelled' || o.status === 'returned' || o.status === 'delivery_failed') ? (
                <Notice tone="warning">Reason: {o.decisionReason}</Notice>
              ) : null}
              {o.collectionCode ? (
                <p>
                  Handover code (give it only when you receive the medicines):{' '}
                  <span className="rounded-lg bg-slate-100 px-3 py-1 font-mono text-base font-semibold tracking-widest">{o.collectionCode}</span>
                </p>
              ) : null}
              {o.availability?.length ? (
                <div>
                  <p className="font-medium">What the pharmacy has <span className="font-normal text-muted-foreground">(checked {when(o.availabilityCheckedAt)})</span></p>
                  <ul className="mt-1 list-disc pl-5">
                    {o.availability.map((a) => (
                      <li key={a.itemIndex}>{a.medicineCode}: {AVAILABILITY_TEXT[a.status] ?? words(a.status)}{a.status === 'partial' && a.quantityAvailable != null ? ` (${a.quantityAvailable})` : ''}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <ol className="space-y-1 border-l-2 border-slate-200 pl-4">
                {o.history.map((h, i) => (
                  <li key={i}><span className="text-muted-foreground">{when(h.at)}</span> · {PATIENT_STATUS_TEXT[h.status as keyof typeof PATIENT_STATUS_TEXT] ?? words(h.status)}{h.note ? ` · ${h.note}` : ''}</li>
                ))}
              </ol>
              {o.status === 'sent' || o.status === 'accepted' ? (
                <ReasonAction label="Cancel order" prompt="Reason (optional)" optional variant="outline"
                  onSubmit={(reason) => run(cancel.mutateAsync({ orderId: o.orderId, reason: reason || undefined }), 'Order cancelled')} />
              ) : null}
            </div>
          </Section>
        ))
      )}
    </div>
  );
}
