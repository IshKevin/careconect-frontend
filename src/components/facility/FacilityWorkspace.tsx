'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Building2, Layers, UserPlus, Users } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DataTable, Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useAuth } from '@/lib/api/auth';
import {
  useCreateDepartment,
  useDepartments,
  useFacility,
  useInviteMember,
  useMemberStatus,
  useMembers,
  useMyMemberships,
  useUpdateDepartmentStatus,
  useUpdateMember,
} from '@/hooks/useFacilityWorkspace';
import { MEMBERSHIP_ROLES } from '@/types/admin-ops';
import type { FacilityMember, MembershipAction, MembershipRole } from '@/types/admin-ops';

// Departments (PF09) and staff (PF10) of one facility. Platform admins and the facility's own
// admins can change things; other active members can look. The server enforces all of it; the UI
// only hides buttons a person cannot use.

const NATIVE_SELECT =
  'h-10 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20 disabled:opacity-50';
const SMALL_SELECT = `${NATIVE_SELECT} h-8 min-w-32`;
const LABEL = 'text-sm font-medium text-slate-700';
const label = (value: string) => value.replace(/_/g, ' ');

// Which actions each status allows, in the order shown.
const ACTIONS_FOR: Record<FacilityMember['status'], MembershipAction[]> = {
  invited: ['remove'],
  pending_approval: ['approve', 'remove'],
  active: ['suspend', 'remove'],
  suspended: ['reactivate', 'remove'],
  removed: [],
};
const ACTION_LABEL: Record<MembershipAction, string> = { approve: 'Approve', suspend: 'Suspend', reactivate: 'Reactivate', remove: 'Remove' };
const ACTION_DONE: Record<MembershipAction, string> = { approve: 'approved', suspend: 'suspended', reactivate: 'reactivated', remove: 'removed' };

export default function FacilityWorkspace({ facilityId, backHref }: { facilityId: string; backHref?: string }) {
  const { user } = useAuth();
  const isPlatformAdmin = user?.userType === 'admin' || user?.userType === 'super_admin';
  const facility = useFacility(facilityId);
  const departments = useDepartments(facilityId);
  const members = useMembers(facilityId);
  const mine = useMyMemberships();

  const myMembership = mine.data?.find((m) => m.facilityId === facilityId && m.givesAccess);
  const canManage = isPlatformAdmin || myMembership?.role === 'facility_admin';

  const createDepartment = useCreateDepartment(facilityId);
  const departmentStatus = useUpdateDepartmentStatus(facilityId);
  const invite = useInviteMember(facilityId);
  const updateMember = useUpdateMember(facilityId);
  const memberStatus = useMemberStatus(facilityId);

  const [departmentForm, setDepartmentForm] = useState({ name: '', code: '' });
  const [inviteForm, setInviteForm] = useState<{ email: string; role: MembershipRole; departmentId: string }>({ email: '', role: 'staff', departmentId: '' });

  // Facility admins cannot grant the facility admin role, nor act on admins or themselves.
  const grantableRoles = isPlatformAdmin ? MEMBERSHIP_ROLES : MEMBERSHIP_ROLES.filter((r) => r !== 'facility_admin');
  const mayActOn = (m: FacilityMember) => isPlatformAdmin || (canManage && m.userId !== user?.userId && m.role !== 'facility_admin');
  const openDepartments = (departments.data ?? []).filter((d) => d.status === 'active');

  if (facility.isLoading) return <Loading />;
  if (facility.error || !facility.data) {
    return <Notice tone="error">{errorText(facility.error, 'This facility could not be opened. You may not be an active member of it.')}</Notice>;
  }
  const f = facility.data;

  const addDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createDepartment.mutateAsync({ name: departmentForm.name.trim(), code: departmentForm.code.trim() || undefined });
      setDepartmentForm({ name: '', code: '' });
      toast.success('Department added');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const sendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await invite.mutateAsync({ email: inviteForm.email.trim(), role: inviteForm.role, departmentId: inviteForm.departmentId || undefined });
      setInviteForm({ email: '', role: 'staff', departmentId: '' });
      toast.success('Invitation sent. It appears in the person’s “My facilities” page.');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const act = async (member: FacilityMember, action: MembershipAction) => {
    const name = [member.firstName, member.lastName].filter(Boolean).join(' ') || member.email;
    let reason: string | undefined;
    if (action === 'suspend' || action === 'remove') {
      const answer = window.prompt(`${ACTION_LABEL[action]} ${name}? Their access ends immediately. Reason (optional):`, '');
      if (answer === null) return;
      reason = answer.trim() || undefined;
    }
    try {
      await memberStatus.mutateAsync({ membershipId: member.membershipId, action, reason });
      toast.success(`${name} ${ACTION_DONE[action]}`);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const change = async (membershipId: string, body: { role?: MembershipRole; departmentId?: string | null }) => {
    try {
      await updateMember.mutateAsync({ membershipId, ...body });
      toast.success('Membership updated');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const toggleDepartment = async (departmentId: string, status: 'active' | 'inactive') => {
    try {
      await departmentStatus.mutateAsync({ departmentId, status });
      toast.success(status === 'inactive' ? 'Department closed' : 'Department reopened');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={f.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="capitalize">{label(f.facilityType)}</span>
            <span aria-hidden>·</span>
            <span>Reg. {f.registrationNumber}</span>
            <span aria-hidden>·</span>
            <span>Facility</span> <StatusBadge value={f.verificationStatus} />
            <span>Organization</span> <StatusBadge value={f.organizationStatus} />
          </span>
        }
        actions={backHref ? <Button variant="outline" onClick={() => { window.location.href = backHref; }}>Back</Button> : undefined}
      />

      {f.verificationStatus !== 'verified' || f.organizationStatus !== 'active' ? (
        <Notice tone="warning">
          Staff get access only while the facility is verified and its organization is active. Until then, members are listed but have no access.
        </Notice>
      ) : null}

      <Section title="Departments" description="Every department belongs to this facility.">
        {canManage ? (
          <form onSubmit={addDepartment} className="mb-5 grid gap-3 sm:grid-cols-[1fr_10rem_auto] sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="d-name" className={LABEL}>Name</Label>
              <Input id="d-name" required minLength={2} value={departmentForm.name} onChange={(e) => setDepartmentForm({ ...departmentForm, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="d-code" className={LABEL}>Code (optional)</Label>
              <Input id="d-code" value={departmentForm.code} onChange={(e) => setDepartmentForm({ ...departmentForm, code: e.target.value })} />
            </div>
            <Button type="submit" disabled={createDepartment.isPending}>{createDepartment.isPending ? 'Saving…' : 'Add department'}</Button>
          </form>
        ) : null}
        {departments.isLoading ? (
          <Loading />
        ) : departments.error ? (
          <Notice tone="error">{errorText(departments.error)}</Notice>
        ) : !departments.data?.length ? (
          <Empty icon={Layers}>No departments yet.</Empty>
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border text-sm">
            {departments.data.map((d) => (
              <li key={d.departmentId} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                <span className="font-medium text-slate-900">
                  {d.name} {d.code ? <span className="font-mono text-xs text-muted-foreground">({d.code})</span> : null}
                </span>
                <span className="flex items-center gap-3">
                  <span className="text-muted-foreground tabular-nums">{d.memberCount} member{d.memberCount === 1 ? '' : 's'}</span>
                  <StatusBadge value={d.status} />
                  {canManage ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={departmentStatus.isPending}
                      onClick={() => toggleDepartment(d.departmentId, d.status === 'active' ? 'inactive' : 'active')}
                    >
                      {d.status === 'active' ? 'Close' : 'Reopen'}
                    </Button>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {canManage ? (
        <Section title="Invite a staff member" description="The person needs an IsanoMed account. They accept the invitation from their “My facilities” page.">
          <form onSubmit={sendInvite} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_12rem_12rem_auto] lg:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="i-email" className={LABEL}>Email</Label>
              <Input id="i-email" type="email" required value={inviteForm.email} onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="i-role" className={LABEL}>Role</Label>
              <select id="i-role" className={`${NATIVE_SELECT} capitalize`} value={inviteForm.role} onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value as MembershipRole })}>
                {grantableRoles.map((r) => <option key={r} value={r}>{label(r)}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="i-dept" className={LABEL}>Department</Label>
              <select id="i-dept" className={NATIVE_SELECT} value={inviteForm.departmentId} onChange={(e) => setInviteForm({ ...inviteForm, departmentId: e.target.value })}>
                <option value="">None</option>
                {openDepartments.map((d) => <option key={d.departmentId} value={d.departmentId}>{d.name}</option>)}
              </select>
            </div>
            <Button type="submit" disabled={invite.isPending}><UserPlus /> {invite.isPending ? 'Sending…' : 'Invite'}</Button>
          </form>
        </Section>
      ) : null}

      <Section flush title="Staff" description={members.data ? `${members.data.length} current or pending` : undefined}>
        {members.isLoading ? (
          <div className="px-5 py-3"><Loading /></div>
        ) : members.error ? (
          <div className="p-5"><Notice tone="error">{errorText(members.error)}</Notice></div>
        ) : !members.data?.length ? (
          <Empty icon={Users}>No staff yet.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th>Person</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
                <th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {members.data.map((m) => {
                const editable = mayActOn(m) && m.status !== 'removed';
                return (
                  <tr key={m.membershipId}>
                    <td className="whitespace-nowrap">
                      <div className="font-medium text-slate-900">{[m.firstName, m.lastName].filter(Boolean).join(' ') || '—'}</div>
                      <div className="text-xs text-muted-foreground">{m.email}</div>
                    </td>
                    <td className="whitespace-nowrap capitalize">
                      {editable ? (
                        <select
                          aria-label={`Role of ${m.email}`}
                          className={`${SMALL_SELECT} capitalize`}
                          value={m.role}
                          disabled={updateMember.isPending}
                          onChange={(e) => change(m.membershipId, { role: e.target.value as MembershipRole })}
                        >
                          {(grantableRoles.includes(m.role) ? grantableRoles : [m.role, ...grantableRoles]).map((r) => <option key={r} value={r}>{label(r)}</option>)}
                        </select>
                      ) : label(m.role)}
                    </td>
                    <td className="whitespace-nowrap">
                      {editable ? (
                        <select
                          aria-label={`Department of ${m.email}`}
                          className={SMALL_SELECT}
                          value={m.departmentId ?? ''}
                          disabled={updateMember.isPending}
                          onChange={(e) => change(m.membershipId, { departmentId: e.target.value || null })}
                        >
                          <option value="">None</option>
                          {openDepartments.map((d) => <option key={d.departmentId} value={d.departmentId}>{d.name}</option>)}
                        </select>
                      ) : m.departmentName ?? '—'}
                    </td>
                    <td className="whitespace-nowrap">
                      <StatusBadge value={m.status} />
                      {m.statusReason ? <div className="mt-1 max-w-48 truncate text-xs text-muted-foreground" title={m.statusReason}>{m.statusReason}</div> : null}
                    </td>
                    <td className="text-right">
                      {mayActOn(m) ? (
                        <span className="inline-flex flex-wrap justify-end gap-2">
                          {ACTIONS_FOR[m.status].map((action) => (
                            <Button
                              key={action}
                              size="sm"
                              variant={action === 'remove' || action === 'suspend' ? 'outline' : 'default'}
                              disabled={memberStatus.isPending}
                              onClick={() => act(m, action)}
                            >
                              {ACTION_LABEL[action]}
                            </Button>
                          ))}
                        </span>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
        )}
      </Section>

      {!canManage ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Building2 className="size-4" /> Only this facility’s administrators can make changes.</p>
      ) : null}
    </div>
  );
}
