'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { fail, run } from '@/components/pharmacy-lab/shared';
import { usePLMutation } from '@/hooks/usePharmacyLab';
import * as PL from '@/lib/api/pharmacy-lab';
import type { LicenceInput } from '@/types/pharmacy-lab';

/** PH01/LAB01: a platform admin records a pharmacy's or laboratory's (renewed) operating licence. */
export function RecordLicence({ facilityId, name }: { facilityId: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ licenceNumber: '', licenceIssuer: '', licenceExpiresOn: '', licenceDocumentRef: '' });
  const save = usePLMutation((body: LicenceInput) => PL.recordLicence(facilityId, body));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.licenceNumber.trim().length < 2 || form.licenceIssuer.trim().length < 2 || !form.licenceExpiresOn) return fail('Enter the licence number, issuer and expiry date.');
    const body: LicenceInput = { licenceNumber: form.licenceNumber.trim(), licenceIssuer: form.licenceIssuer.trim(), licenceExpiresOn: form.licenceExpiresOn };
    if (form.licenceDocumentRef.trim()) body.licenceDocumentRef = form.licenceDocumentRef.trim();
    const r = await run(save.mutateAsync(body), `Licence recorded for ${name}`);
    if (r !== undefined) setOpen(false);
  };

  if (!open) return <Button size="sm" variant="outline" className="mr-2" onClick={() => setOpen(true)}>Record licence</Button>;
  return (
    <form onSubmit={submit} className="mt-2 grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-left text-sm sm:grid-cols-2">
      <Input placeholder="Licence number" value={form.licenceNumber} onChange={(e) => setForm({ ...form, licenceNumber: e.target.value })} maxLength={100} />
      <Input placeholder="Issued by" value={form.licenceIssuer} onChange={(e) => setForm({ ...form, licenceIssuer: e.target.value })} maxLength={200} />
      <label className="space-y-1"><span className="text-xs text-muted-foreground">Expires on</span><Input type="date" value={form.licenceExpiresOn} onChange={(e) => setForm({ ...form, licenceExpiresOn: e.target.value })} /></label>
      <label className="space-y-1"><span className="text-xs text-muted-foreground">Document reference (optional)</span><Input value={form.licenceDocumentRef} onChange={(e) => setForm({ ...form, licenceDocumentRef: e.target.value })} maxLength={300} /></label>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" size="sm" disabled={save.isPending}>Save licence</Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </form>
  );
}
