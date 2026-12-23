import api from './api';
import type {
  Department,
  DepartmentStatus,
  FacilityDetail,
  FacilityMember,
  MembershipAction,
  MembershipRole,
  MyMembership,
} from '../../types/admin-ops';
import type { Department as SavedDepartment, Membership } from '@/contracts/generated/facility-membership/facility-membership.v1';

// Facility workspace (PF09 departments, PF10 memberships). Platform admins can use every call;
// a facility admin only for their own facility. The server checks this on every request.

type Envelope<T> = { success: boolean; data: T };

export const getMyMemberships = async () =>
  (await api.get<Envelope<MyMembership[]>>('/facilities/memberships/mine')).data.data;

export const acceptInvitation = async (membershipId: string) =>
  (await api.post<Envelope<Membership>>(`/facilities/memberships/${membershipId}/accept`)).data.data;

export const leaveMembership = async (membershipId: string) =>
  (await api.post<Envelope<Membership>>(`/facilities/memberships/${membershipId}/leave`)).data.data;

export const getFacility = async (facilityId: string) =>
  (await api.get<Envelope<FacilityDetail>>(`/facilities/${facilityId}`)).data.data;

export const getDepartments = async (facilityId: string) =>
  (await api.get<Envelope<Department[]>>(`/facilities/${facilityId}/departments`)).data.data;

export const createDepartment = async (facilityId: string, body: { name: string; code?: string }) =>
  (await api.post<Envelope<SavedDepartment>>(`/facilities/${facilityId}/departments`, body)).data.data;

export const updateDepartment = async (
  facilityId: string,
  departmentId: string,
  body: { name?: string; code?: string; status?: DepartmentStatus },
) => (await api.patch<Envelope<SavedDepartment>>(`/facilities/${facilityId}/departments/${departmentId}`, body)).data.data;

export const getMembers = async (facilityId: string) =>
  (await api.get<Envelope<FacilityMember[]>>(`/facilities/${facilityId}/memberships`)).data.data;

export const inviteMember = async (facilityId: string, body: { email: string; role: MembershipRole; departmentId?: string }) =>
  (await api.post<Envelope<Membership>>(`/facilities/${facilityId}/memberships/invite`, body)).data.data;

export const updateMember = async (
  facilityId: string,
  membershipId: string,
  body: { role?: MembershipRole; departmentId?: string | null },
) => (await api.patch<Envelope<Membership>>(`/facilities/${facilityId}/memberships/${membershipId}`, body)).data.data;

export const changeMemberStatus = async (facilityId: string, membershipId: string, action: MembershipAction, reason?: string) =>
  (await api.post<Envelope<Membership>>(`/facilities/${facilityId}/memberships/${membershipId}/${action}`, reason ? { reason } : {})).data.data;
