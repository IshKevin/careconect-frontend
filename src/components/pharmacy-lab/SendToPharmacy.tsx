'use client';

import Link from 'next/link';
import { useFeatures } from '@/hooks/usePlatform';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { DistrictSelect } from '@/components/ui/DistrictSelect';
import { canonicalDistrict } from '@/lib/rwanda-locations';
import { Notice } from '@/components/dashboard/common';
import { fail, run } from '@/components/pharmacy-lab/shared';
import { usePharmacyDirectory, usePLMutation } from '@/hooks/usePharmacyLab';
import * as PL from '@/lib/api/pharmacy-lab';
import type { Fulfilment, SendPrescriptionInput } from '@/types/pharmacy-lab';

const SELECT = 'h-10 w-full rounded-lg border border-input bg-card px-3 text-sm';

/** PH01: the patient picks a pharmacy and how to get the medicines, and sends the prescription there. */
export function SendToPharmacy({ prescriptionId }: { prescriptionId: string }) {
  const features = useFeatures();
  const [open, setOpen] = useState(false);
  const [district, setDistrict] = useState('');
  const [fulfilment, setFulfilment] = useState<Fulfilment>('collection');
  const [facilityId, setFacilityId] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryDistrict, setDeliveryDistrict] = useState('');
  const params = { district: fulfilment === 'collection' ? district.trim() || undefined : undefined, deliversTo: fulfilment === 'delivery' ? deliveryDistrict.trim() || undefined : undefined };
  const directory = usePharmacyDirectory(params, open);
  const send = usePLMutation((body: SendPrescriptionInput) => PL.sendPrescription(body));
  const [sent, setSent] = useState(false);

  const options = (directory.data ?? []).filter((p) => (fulfilment === 'collection' ? p.offersCollection : p.offersDelivery));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facilityId) return fail('Choose a pharmacy.');
    if (fulfilment === 'delivery' && (address.trim().length < 5 || !deliveryDistrict.trim())) return fail('Enter the delivery address and district.');
    const body: SendPrescriptionInput = { prescriptionId, facilityId, fulfilment };
    if (fulfilment === 'delivery') Object.assign(body, { deliveryAddress: address.trim(), deliveryDistrict: canonicalDistrict(deliveryDistrict) ?? undefined });
    const r = await run(send.mutateAsync(body), 'Sent. The pharmacy will check it and confirm what they have.');
    if (r) { setSent(true); setOpen(false); }
  };

  // AD14: sending to a pharmacy, and delivery, can be switched off.
  if (!features.isOn('pharmacy_orders')) return <p className="text-xs text-muted-foreground">Sending prescriptions to a pharmacy is paused at the moment. Take this prescription to a pharmacy yourself.</p>;
  if (sent) return <Notice tone="success">Sent to the pharmacy. Follow it in <Link href="/patient/pharmacy-orders" className="underline">My pharmacy orders</Link>.</Notice>;
  if (!open) return <Button size="sm" variant="outline" onClick={() => setOpen(true)}>Send to a pharmacy</Button>;

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-slate-200 p-4">
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="radio" checked={fulfilment === 'collection'} onChange={() => { setFulfilment('collection'); setFacilityId(''); }} /> I will collect it</label>
        {features.isOn('pharmacy_delivery') ? (
          <label className="flex items-center gap-2"><input type="radio" checked={fulfilment === 'delivery'} onChange={() => { setFulfilment('delivery'); setFacilityId(''); }} /> Deliver it to me</label>
        ) : <span className="text-xs text-muted-foreground">Delivery is paused at the moment.</span>}
      </div>
      {fulfilment === 'collection' ? (
        <label className="block space-y-1 text-sm"><span className="font-medium">District (optional)</span><DistrictSelect value={district} onChange={(d) => setDistrict(d ?? '')} emptyLabel="Any district" /></label>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm"><span className="font-medium">Delivery district</span><DistrictSelect value={deliveryDistrict} onChange={(d) => setDeliveryDistrict(d ?? '')} /></label>
          <label className="space-y-1 text-sm"><span className="font-medium">Delivery address</span><Input value={address} onChange={(e) => setAddress(e.target.value)} maxLength={300} /></label>
        </div>
      )}
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Pharmacy</span>
        <select className={SELECT} value={facilityId} onChange={(e) => setFacilityId(e.target.value)}>
          <option value="">{directory.isLoading ? 'Loading…' : options.length ? 'Choose a pharmacy' : 'No pharmacy matches'}</option>
          {options.map((p) => (
            <option key={p.facilityId} value={p.facilityId}>{p.name}{p.district ? ` · ${p.district}` : ''}{p.address ? ` · ${p.address}` : ''}</option>
          ))}
        </select>
      </label>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={send.isPending}>Send</Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </form>
  );
}
