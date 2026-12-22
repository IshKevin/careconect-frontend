'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { toast } from 'sonner';
import { Building2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useAcceptInvitation, useLeaveMembership, useMyMemberships } from '@/hooks/useFacilityWorkspace';
import type { MyMembership } from '@/types/admin-ops';

// PF10: the signed-in person's facility memberships and invitations.

const label = (value: string) => value.replace(/_/g, ' ');

export default function MyFacilitiesPage() {
  // Also served at /clinical/facilities for nurses.
  const base = usePathname().startsWith('/clinical') ? '/clinical/facilities' : '/doctor/facilities';
  const { data, isLoading, error } = useMyMemberships();
  const accept = useAcceptInvitation();
  const leave = useLeaveMembership();

  const invitations = (data ?? []).filter((m) => m.status === 'invited');
  const memberships = (data ?? []).filter((m) => m.status !== 'invited');

  const onAccept = async (m: MyMembership) => {
    try {
      await accept.mutateAsync(m.membershipId);
      toast.success(`You joined ${m.facilityName}`);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const onLeave = async (m: MyMembership) => {
    const verb = m.status === 'invited' ? 'Decline the invitation from' : m.status === 'pending_approval' ? 'Withdraw your request to' : 'Leave';
    if (!window.confirm(`${verb} ${m.facilityName}?`)) return;
    try {
      await leave.mutateAsync(m.membershipId);
      toast.success('Done');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="My facilities" description="Facilities you work at, and invitations waiting for your answer." />

      {isLoading ? (
        <Loading />
      ) : error ? (
        <Notice tone="error">{errorText(error, 'Your facilities could not be loaded.')}</Notice>
      ) : (
        <>
          {invitations.length ? (
            <Section title="Invitations" description="Accepting gives you access as soon as the facility is verified and its organization active.">
              <ul className="divide-y divide-border rounded-xl border border-border text-sm">
                {invitations.map((m) => (
                  <li key={m.membershipId} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <div>
                      <div className="font-medium text-slate-900">{m.facilityName}</div>
                      <div className="text-xs capitalize text-muted-foreground">
                        {m.organizationName} · as {label(m.role)}{m.departmentName ? ` · ${m.departmentName}` : ''}
                      </div>
                    </div>
                    <span className="flex gap-2">
                      <Button size="sm" disabled={accept.isPending} onClick={() => onAccept(m)}>Accept</Button>
                      <Button size="sm" variant="outline" disabled={leave.isPending} onClick={() => onLeave(m)}>Decline</Button>
                    </span>
                  </li>
                ))}
              </ul>
            </Section>
          ) : null}

          <Section flush title="Memberships">
            {!memberships.length ? (
              <Empty icon={Building2}>You are not a member of any facility yet. A facility administrator can invite you.</Empty>
            ) : (
              <DataTable>
                <thead>
                  <tr>
                    <th>Facility</th>
                    <th>Role</th>
                    <th>Department</th>
                    <th>Membership</th>
                    <th>Access</th>
                    <th><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {memberships.map((m) => (
                    <tr key={m.membershipId}>
                      <td className="whitespace-nowrap">
                        <div className="font-medium text-slate-900">{m.facilityName}</div>
                        <div className="text-xs text-muted-foreground">{m.organizationName}</div>
                      </td>
                      <td className="whitespace-nowrap capitalize">{label(m.role)}</td>
                      <td className="whitespace-nowrap">{m.departmentName ?? '—'}</td>
                      <td className="whitespace-nowrap"><StatusBadge value={m.status} /></td>
                      <td className="whitespace-nowrap">
                        {m.givesAccess ? (
                          <StatusBadge value="active" />
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {m.status !== 'active' ? 'No access' : m.facilityStatus !== 'verified' ? `Facility ${label(m.facilityStatus)}` : `Organization ${m.organizationStatus}`}
                          </span>
                        )}
                      </td>
                      <td className="text-right">
                        <span className="inline-flex gap-2">
                          {m.givesAccess ? (
                            <Button asChild size="sm" variant="outline">
                              <Link href={`${base}/${m.facilityId}`}>{m.role === 'facility_admin' ? 'Manage' : 'Open'}</Link>
                            </Button>
                          ) : null}
                          <Button size="sm" variant="ghost" disabled={leave.isPending} onClick={() => onLeave(m)}>
                            {m.status === 'pending_approval' ? 'Withdraw' : 'Leave'}
                          </Button>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </DataTable>
            )}
          </Section>
        </>
      )}
    </div>
  );
}
