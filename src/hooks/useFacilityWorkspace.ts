'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createOrganization, getOrganizations, updateOrganization } from '@/lib/api/admin';
import {
  acceptInvitation,
  changeMemberStatus,
  createDepartment,
  getDepartments,
  getFacility,
  getMembers,
  getMyMemberships,
  inviteMember,
  leaveMembership,
  updateDepartment,
  updateMember,
} from '@/lib/api/facilities';
import type { DepartmentStatus, MembershipAction, MembershipRole, OrganizationStatus } from '@/types/admin-ops';

// ---- Organizations (platform admins) ----

export const useOrganizations = () => useQuery({ queryKey: ['admin', 'organizations'], queryFn: getOrganizations });

export const useCreateOrganization = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createOrganization, onSuccess: () => qc.invalidateQueries({ queryKey: ['admin'] }) });
};

export const useUpdateOrganizationStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ organizationId, status }: { organizationId: string; status: OrganizationStatus }) =>
      updateOrganization(organizationId, { status }),
    // Facility access depends on the organization, so facility views refresh too.
    onSuccess: () => qc.invalidateQueries(),
  });
};

// ---- Facility workspace ----

export const useMyMemberships = () => useQuery({ queryKey: ['memberships', 'mine'], queryFn: getMyMemberships });

const useInvalidateAll = () => {
  const qc = useQueryClient();
  return () => qc.invalidateQueries();
};

export const useAcceptInvitation = () => {
  const done = useInvalidateAll();
  return useMutation({ mutationFn: acceptInvitation, onSuccess: done });
};

export const useLeaveMembership = () => {
  const done = useInvalidateAll();
  return useMutation({ mutationFn: leaveMembership, onSuccess: done });
};

export const useFacility = (facilityId: string) =>
  useQuery({ queryKey: ['facility', facilityId], queryFn: () => getFacility(facilityId), retry: false });

export const useDepartments = (facilityId: string) =>
  useQuery({ queryKey: ['facility', facilityId, 'departments'], queryFn: () => getDepartments(facilityId), retry: false });

export const useMembers = (facilityId: string) =>
  useQuery({ queryKey: ['facility', facilityId, 'members'], queryFn: () => getMembers(facilityId), retry: false });

export const useCreateDepartment = (facilityId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { name: string; code?: string }) => createDepartment(facilityId, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['facility', facilityId] }),
  });
};

export const useUpdateDepartmentStatus = (facilityId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ departmentId, status }: { departmentId: string; status: DepartmentStatus }) =>
      updateDepartment(facilityId, departmentId, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['facility', facilityId] }),
  });
};

export const useInviteMember = (facilityId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { email: string; role: MembershipRole; departmentId?: string }) => inviteMember(facilityId, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['facility', facilityId] }),
  });
};

export const useUpdateMember = (facilityId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ membershipId, ...body }: { membershipId: string; role?: MembershipRole; departmentId?: string | null }) =>
      updateMember(facilityId, membershipId, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['facility', facilityId] }),
  });
};

export const useMemberStatus = (facilityId: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ membershipId, action, reason }: { membershipId: string; action: MembershipAction; reason?: string }) =>
      changeMemberStatus(facilityId, membershipId, action, reason),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['facility', facilityId] }),
  });
};
