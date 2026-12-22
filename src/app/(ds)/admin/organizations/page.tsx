'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Landmark } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useCreateOrganization, useOrganizations, useUpdateOrganizationStatus } from '@/hooks/useFacilityWorkspace';
import type { OrganizationStatus, OrganizationType } from '@/types/admin-ops';

// PF07: healthcare organizations. Each facility belongs to one; suspending or closing an
// organization immediately removes its facilities' staff access.

const TYPES: OrganizationType[] = ['private', 'public', 'faith_based', 'ngo', 'other'];
const STATUSES: OrganizationStatus[] = ['pending', 'active', 'suspended', 'closed'];
const NATIVE_SELECT =
  'h-10 w-full rounded-lg border border-input bg-card px-3 text-sm capitalize shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:opacity-50';
const LABEL = 'text-sm font-medium text-slate-700';

const emptyForm = { name: '', registrationNumber: '', organizationType: 'private' as OrganizationType, district: '', contactEmail: '', contactPhone: '' };

export default function AdminOrganizationsPage() {
  const { data: organizations, isLoading, error } = useOrganizations();
  const create = useCreateOrganization();
  const updateStatus = useUpdateOrganizationStatus();
  const [form, setForm] = useState(emptyForm);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await create.mutateAsync({
        name: form.name.trim(),
        registrationNumber: form.registrationNumber.trim(),
        organizationType: form.organizationType,
        district: form.district.trim() || undefined,
        contactEmail: form.contactEmail.trim() || undefined,
        contactPhone: form.contactPhone.trim() || undefined,
      });
      setForm(emptyForm);
      toast.success('Organization registered (pending until activated)');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const setStatus = async (organizationId: string, name: string, status: OrganizationStatus) => {
    if ((status === 'suspended' || status === 'closed') && !window.confirm(`${status === 'closed' ? 'Close' : 'Suspend'} ${name}? Staff at all of its facilities lose access immediately.`)) {
      return;
    }
    try {
      await updateStatus.mutateAsync({ organizationId, status });
      toast.success(`${name} is now ${status}`);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizations"
        description="Organizations own facilities. Staff get access only while their facility's organization is active."
      />

      <Section title="Register an organization" description="New organizations start as pending.">
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="o-name" className={LABEL}>Name</Label>
            <Input id="o-name" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="o-reg" className={LABEL}>Registration number</Label>
            <Input id="o-reg" required minLength={3} value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="o-type" className={LABEL}>Type</Label>
            <select id="o-type" className={NATIVE_SELECT} value={form.organizationType} onChange={(e) => setForm({ ...form, organizationType: e.target.value as OrganizationType })}>
              {TYPES.map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="o-district" className={LABEL}>District</Label>
            <Input id="o-district" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="o-email" className={LABEL}>Contact email</Label>
            <Input id="o-email" type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="o-phone" className={LABEL}>Contact phone</Label>
            <Input id="o-phone" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
          </div>
          <div className="flex justify-end sm:col-span-2 lg:col-span-3">
            <Button className="w-full sm:w-auto" type="submit" disabled={create.isPending}>{create.isPending ? 'Saving…' : 'Register organization'}</Button>
          </div>
        </form>
      </Section>

      <Section flush title="All organizations" description={organizations ? `${organizations.length} registered` : undefined}>
        {isLoading ? (
          <div className="px-5 py-3"><Loading /></div>
        ) : error ? (
          <div className="p-5"><Notice tone="error">{errorText(error, 'Organizations could not be loaded.')}</Notice></div>
        ) : !organizations?.length ? (
          <Empty icon={Landmark}>No organizations yet.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Reg. no.</th>
                <th className="text-right">Facilities</th>
                <th>Status</th>
                <th>Change status</th>
              </tr>
            </thead>
            <tbody>
              {organizations.map((o) => (
                <tr key={o.organizationId}>
                  <td className="whitespace-nowrap font-medium text-slate-900">{o.name}</td>
                  <td className="whitespace-nowrap capitalize text-slate-700">{o.organizationType.replace(/_/g, ' ')}</td>
                  <td className="whitespace-nowrap text-slate-700">{o.registrationNumber}</td>
                  <td className="text-right tabular-nums text-slate-700">{o.facilityCount ?? 0}</td>
                  <td className="whitespace-nowrap"><StatusBadge value={o.status} /></td>
                  <td>
                    <select
                      aria-label={`Status for ${o.name}`}
                      value={o.status}
                      disabled={updateStatus.isPending}
                      onChange={(e) => setStatus(o.organizationId, o.name, e.target.value as OrganizationStatus)}
                      className={cn(NATIVE_SELECT, 'h-8 min-w-34')}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
