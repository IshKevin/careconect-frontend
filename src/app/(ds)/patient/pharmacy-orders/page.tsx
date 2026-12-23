'use client';

import Link from 'next/link';
import { Store } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Loading, Notice, PageHeader, Section, StatusBadge } from '@/components/dashboard/common';
import { ReasonAction } from '@/components/clinical/shared';
import { patientStatusText, run, when, words } from '@/components/pharmacy-lab/shared';
import { useMyPharmacyOrders, usePLMutation } from '@/hooks/usePharmacyLab';
import * as PL from '@/lib/api/pharmacy-lab';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/pharmacyOrders';

// PH01/PH02/PH08: prescriptions the patient sent to a pharmacy, and where each one is.

const AVAILABILITY_KEYS: Record<string, keyof typeof text.en> = {
  available: 'avail_available',
  partial: 'avail_partial',
  unavailable: 'avail_unavailable',
};

export default function MyPharmacyOrdersPage() {
  const t = useT(text);
  const orders = useMyPharmacyOrders();
  const cancel = usePLMutation(({ orderId, reason }: { orderId: string; reason?: string }) => PL.cancelMyPharmacyOrder(orderId, reason));
  const availabilityText = (status: string) => (AVAILABILITY_KEYS[status] ? t(AVAILABILITY_KEYS[status]) : words(status));

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={<Button asChild variant="outline" className="h-11"><Link href="/patient/prescriptions">{t('goToPrescriptions')}</Link></Button>}
      />
      {orders.isLoading ? (
        <Loading rows={3} />
      ) : orders.error ? (
        <Section title={t('ordersTitle')}><ErrorState error={orders.error} onRetry={() => orders.refetch()} /></Section>
      ) : !orders.data?.length ? (
        <Section title={t('ordersTitle')}>
          <Empty
            icon={Store}
            action={<Button asChild className="h-11"><Link href="/patient/prescriptions">{t('goToPrescriptions')}</Link></Button>}
          >
            {t('empty')}
          </Empty>
        </Section>
      ) : (
        orders.data.map((o) => (
          <Section
            key={o.orderId}
            title={<span className="flex flex-wrap items-center gap-2">{o.pharmacy.name} <StatusBadge value={o.status} /></span>}
            description={`${patientStatusText(o.status)} · ${o.fulfilment === 'delivery' ? t('deliveryTo', { address: `${o.deliveryAddress ?? ''}${o.deliveryDistrict ? `, ${o.deliveryDistrict}` : ''}` }) : t('youCollect')}`}
          >
            <div className="space-y-4 text-sm">
              {o.pharmacy.address || o.pharmacy.contactPhone ? <p className="text-muted-foreground">{[o.pharmacy.address, o.pharmacy.contactPhone].filter(Boolean).join(' · ')}</p> : null}
              {o.decisionReason && (o.status === 'rejected' || o.status === 'cancelled' || o.status === 'returned' || o.status === 'delivery_failed') ? (
                <Notice tone="warning">{t('reason', { reason: o.decisionReason })}</Notice>
              ) : null}
              {o.collectionCode ? (
                <p className="flex flex-wrap items-center gap-2">
                  {t('handoverCode')}{' '}
                  <span className="rounded-lg bg-slate-100 px-3 py-1 font-mono text-base font-semibold tracking-widest">{o.collectionCode}</span>
                </p>
              ) : null}
              {o.availability?.length ? (
                <div>
                  <p className="font-medium">{t('availability')} <span className="font-normal text-muted-foreground">{t('checkedAt', { date: when(o.availabilityCheckedAt) })}</span></p>
                  <ul className="mt-1 list-disc pl-5">
                    {o.availability.map((a) => (
                      <li key={a.itemIndex}>
                        {t('availLine', { medicine: a.medicineCode, status: availabilityText(a.status) })}
                        {a.status === 'partial' && a.quantityAvailable != null ? ` (${a.quantityAvailable})` : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <ol className="space-y-1 border-l-2 border-slate-200 pl-4">
                {o.history.map((h, i) => (
                  <li key={i}><span className="text-muted-foreground">{when(h.at)}</span> · {patientStatusText(h.status)}{h.note ? ` · ${h.note}` : ''}</li>
                ))}
              </ol>
              {o.status === 'sent' || o.status === 'accepted' ? (
                <ReasonAction label={t('cancelOrder')} prompt={t('cancelReason')} optional variant="outline"
                  onSubmit={(reason) => run(cancel.mutateAsync({ orderId: o.orderId, reason: reason || undefined }), t('orderCancelled'))} />
              ) : null}
            </div>
          </Section>
        ))
      )}
    </div>
  );
}
