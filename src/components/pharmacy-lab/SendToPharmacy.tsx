'use client';

import Link from 'next/link';
import { useFeatures } from '@/hooks/usePlatform';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DistrictSelect } from '@/components/ui/DistrictSelect';
import { canonicalDistrict } from '@/lib/rwanda-locations';
import { Notice } from '@/components/dashboard/common';
import { run } from '@/components/pharmacy-lab/shared';
import { usePharmacyDirectory, usePLMutation } from '@/hooks/usePharmacyLab';
import * as PL from '@/lib/api/pharmacy-lab';
import type { Fulfilment, SendPrescriptionInput } from '@/types/pharmacy-lab';
import { useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import text from '@/i18n/messages/pharmacyOrders';

const SELECT = 'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

type FieldName = 'pharmacy' | 'delivery';

/** PH01: the patient picks a pharmacy and how to get the medicines, and sends the prescription there. */
export function SendToPharmacy({ prescriptionId }: { prescriptionId: string }) {
  const t = useT(text);
  const tc = useT(common);
  const features = useFeatures();
  const [open, setOpen] = useState(false);
  const [district, setDistrict] = useState('');
  const [fulfilment, setFulfilment] = useState<Fulfilment>('collection');
  const [facilityId, setFacilityId] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryDistrict, setDeliveryDistrict] = useState('');
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const params = { district: fulfilment === 'collection' ? district.trim() || undefined : undefined, deliversTo: fulfilment === 'delivery' ? deliveryDistrict.trim() || undefined : undefined };
  const directory = usePharmacyDirectory(params, open);
  const send = usePLMutation((body: SendPrescriptionInput) => PL.sendPrescription(body));
  const [sent, setSent] = useState(false);
  const ids = { pharmacy: `pharmacy-${prescriptionId}`, address: `address-${prescriptionId}` };

  const options = (directory.data ?? []).filter((p) => (fulfilment === 'collection' ? p.offersCollection : p.offersDelivery));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facilityId) return setErrors({ pharmacy: t('errChoosePharmacy') });
    if (fulfilment === 'delivery' && (address.trim().length < 5 || !deliveryDistrict.trim())) return setErrors({ delivery: t('errDelivery') });
    setErrors({});
    const body: SendPrescriptionInput = { prescriptionId, facilityId, fulfilment };
    if (fulfilment === 'delivery') Object.assign(body, { deliveryAddress: address.trim(), deliveryDistrict: canonicalDistrict(deliveryDistrict) ?? undefined });
    const r = await run(send.mutateAsync(body), t('sentToast'));
    if (r) { setSent(true); setOpen(false); }
  };

  // AD14: sending to a pharmacy, and delivery, can be switched off.
  if (!features.isOn('pharmacy_orders')) return <p className="text-xs text-muted-foreground">{t('paused')}</p>;
  if (sent) {
    return (
      <Notice tone="success">
        {t('sentNotice')}{' '}
        <Link href="/patient/pharmacy-orders" className="font-medium underline">{t('followIt')}</Link>
      </Notice>
    );
  }
  if (!open) return <Button variant="outline" className="h-11" onClick={() => setOpen(true)}>{t('sendToPharmacy')}</Button>;

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-slate-200 p-4" noValidate>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">{t('howToGet')}</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <label className="flex min-h-11 items-center gap-2">
            <input type="radio" name={`fulfilment-${prescriptionId}`} className="size-4" checked={fulfilment === 'collection'} onChange={() => { setFulfilment('collection'); setFacilityId(''); setErrors({}); }} /> {t('collect')}
          </label>
          {features.isOn('pharmacy_delivery') ? (
            <label className="flex min-h-11 items-center gap-2">
              <input type="radio" name={`fulfilment-${prescriptionId}`} className="size-4" checked={fulfilment === 'delivery'} onChange={() => { setFulfilment('delivery'); setFacilityId(''); setErrors({}); }} /> {t('deliver')}
            </label>
          ) : <span className="flex min-h-11 items-center text-xs text-muted-foreground">{t('deliveryPaused')}</span>}
        </div>
      </fieldset>
      {fulfilment === 'collection' ? (
        <label className="block space-y-1 text-sm"><span className="font-medium">{t('districtOptional')}</span><DistrictSelect className="min-h-11" value={district} onChange={(d) => setDistrict(d ?? '')} emptyLabel={t('anyDistrict')} /></label>
      ) : (
        <div className="space-y-1">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-sm"><span className="font-medium">{t('deliveryDistrict')}</span><DistrictSelect className="min-h-11" value={deliveryDistrict} onChange={(d) => { setDeliveryDistrict(d ?? ''); if (errors.delivery) setErrors({}); }} /></label>
            <label className="block space-y-1 text-sm" htmlFor={ids.address}>
              <span className="font-medium">{t('deliveryAddress')}</span>
              <Input
                id={ids.address}
                className="h-11"
                value={address}
                onChange={(e) => { setAddress(e.target.value); if (errors.delivery) setErrors({}); }}
                maxLength={300}
                aria-invalid={!!errors.delivery}
                aria-describedby={errors.delivery ? `${ids.address}-error` : undefined}
              />
            </label>
          </div>
          {errors.delivery ? <p id={`${ids.address}-error`} role="alert" className="text-xs font-medium text-rose-700">{errors.delivery}</p> : null}
        </div>
      )}
      <label className="block space-y-1 text-sm" htmlFor={ids.pharmacy}>
        <span className="font-medium">{t('pharmacy')}</span>
        <select
          id={ids.pharmacy}
          className={SELECT}
          value={facilityId}
          onChange={(e) => { setFacilityId(e.target.value); if (errors.pharmacy) setErrors({}); }}
          aria-invalid={!!errors.pharmacy}
          aria-describedby={errors.pharmacy ? `${ids.pharmacy}-error` : undefined}
        >
          <option value="">{directory.isLoading ? tc('loading') : options.length ? t('choosePharmacy') : t('noPharmacy')}</option>
          {options.map((p) => (
            <option key={p.facilityId} value={p.facilityId}>{p.name}{p.district ? ` · ${p.district}` : ''}{p.address ? ` · ${p.address}` : ''}</option>
          ))}
        </select>
      </label>
      {errors.pharmacy ? <p id={`${ids.pharmacy}-error`} role="alert" className="text-xs font-medium text-rose-700">{errors.pharmacy}</p> : null}
      <div className="flex gap-2">
        <Button type="submit" className="h-11" disabled={send.isPending}>{send.isPending ? t('sending') : t('send')}</Button>
        <Button type="button" className="h-11" variant="ghost" onClick={() => { setOpen(false); setErrors({}); }}>{tc('cancel')}</Button>
      </div>
    </form>
  );
}
