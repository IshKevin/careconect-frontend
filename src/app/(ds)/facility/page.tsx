'use client';

import Link from 'next/link';
import { Bell, Building2, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { toast } from 'sonner';
import { useAcceptInvitation, useLeaveMembership, useMyMemberships } from '@/hooks/useFacilityWorkspace';
import { useMyNotices } from '@/hooks/useFacilityOps';
import { label } from '@/components/facility/ops/shared';

// Section 9: pick the facility to work in. Only memberships that give access can be opened.

export default function FacilityPickerPage() {
  const { data, isLoading, error } = useMyMemberships();
  const notices = useMyNotices(true);
  const memberships = (data ?? []).filter((m) => m.status !== 'removed');
  const accept = useAcceptInvitation();
  const decline = useLeaveMembership();

  // Any invited person (staff, nurse or doctor) accepts or declines here.
  const respond = async (membershipId: string, facilityName: string, answer: 'accept' | 'decline') => {
    if (answer === 'decline' && !window.confirm(`Decline the invitation to ${facilityName}?`)) return;
    try {
      await (answer === 'accept' ? accept : decline).mutateAsync(membershipId);
      toast.success(answer === 'accept' ? `You joined ${facilityName}.` : 'Invitation declined.');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Facility workspace"
        description="Choose the facility you are working at."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/facility/notifications">
                <Bell className="size-4" /> Notices{notices.data?.unread ? ` (${notices.data.unread})` : ''}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/facility/register"><Plus className="size-4" /> Register a facility</Link>
            </Button>
          </>
        }
      />

      {isLoading ? (
        <Loading />
      ) : error ? (
        <Notice tone="error">{errorText(error, 'Your facilities could not be loaded.')}</Notice>
      ) : !memberships.length ? (
        <Section title="Your facilities">
          <Empty icon={Building2} action={<Button asChild><Link href="/facility/register">Register a facility</Link></Button>}>
            You are not a member of any facility yet. A facility administrator can invite you, or you can register your facility.
          </Empty>
        </Section>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {memberships.map((m) => (
            <div key={m.membershipId} className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
              <div>
                <div className="font-semibold text-slate-900">{m.facilityName}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{m.organizationName}</div>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span className="capitalize text-slate-700">{label(m.role)}</span>
                  <StatusBadge value={m.status} />
                </div>
                {!m.givesAccess ? (
                  <p className="mt-3 text-xs text-muted-foreground">
                    {m.status === 'invited'
                      ? 'You have been invited. Accept to get access.'
                      : m.status !== 'active'
                        ? 'No access with this membership.'
                        : m.facilityStatus !== 'verified'
                          ? `The facility is ${label(m.facilityStatus)}.`
                          : `The organization is ${m.organizationStatus}.`}
                  </p>
                ) : null}
              </div>
              {m.givesAccess ? (
                <Button asChild size="sm"><Link href={`/facility/${m.facilityId}`}>Open workspace</Link></Button>
              ) : m.status === 'invited' ? (
                <span className="flex gap-2">
                  <Button size="sm" disabled={accept.isPending} onClick={() => respond(m.membershipId, m.facilityName, 'accept')}>Accept</Button>
                  <Button size="sm" variant="outline" disabled={decline.isPending} onClick={() => respond(m.membershipId, m.facilityName, 'decline')}>Decline</Button>
                </span>
              ) : (
                <Button size="sm" variant="outline" disabled>Not available</Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
