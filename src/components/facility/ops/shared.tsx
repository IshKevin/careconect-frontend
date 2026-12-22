'use client';

import { useParams } from 'next/navigation';
import { useFacilityProfile } from '@/hooks/useFacilityOps';
import type { WorkspaceRole } from '@/types/facility';
import type { FacilityType } from '@/types/admin-ops';

export const SELECT =
  'h-10 w-full rounded-lg border border-input bg-card px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20';
export const LABEL = 'text-sm font-medium text-slate-700';

export const label = (value: string | null | undefined) => (value ?? '').replace(/_/g, ' ');

/** Today in Kigali (UTC+2, no daylight saving), as YYYY-MM-DD. The server uses Kigali dates. */
export const kigaliToday = (offsetDays = 0) => {
  const d = new Date(Date.now() + 2 * 3600_000 + offsetDays * 86400_000);
  return d.toISOString().slice(0, 10);
};

export const hhmm = (time: string | null | undefined) => (time ? time.slice(0, 5) : '—');

export const MANAGER_ROLES: WorkspaceRole[] = ['facility_admin', 'platform_admin'];

export type TabKey =
  | ''
  | 'profile'
  | 'staff'
  | 'services'
  | 'schedules'
  | 'appointments'
  | 'queue'
  | 'workload'
  | 'performance'
  | 'billing'
  | 'notifications'
  | 'access-reviews'
  | 'audit'
  // Section 10
  | 'pharmacy-orders'
  | 'products'
  | 'stock'
  | 'reconciliation'
  | 'lab-orders'
  | 'lab-tests'
  // Section 13
  | 'insurance'
  | 'claims';

const M = MANAGER_ROLES;
/** Facilities that see patients; pharmacies and laboratories get their own tabs instead. */
const CARE: FacilityType[] = ['hospital', 'clinic', 'private_practice', 'health_center'];
/** Which workspace roles see which tab (and, where set, at which facility types). The server enforces the same rules on every call. */
export const TABS: { key: TabKey; label: string; roles: WorkspaceRole[]; types?: FacilityType[] }[] = [
  { key: '', label: 'Overview', roles: [...M, 'receptionist', 'nurse', 'doctor', 'pharmacist', 'lab_technician', 'staff'] },
  { key: 'pharmacy-orders', label: 'Prescriptions', roles: [...M, 'pharmacist', 'staff'], types: ['pharmacy'] },
  { key: 'products', label: 'Products', roles: [...M, 'pharmacist', 'staff'], types: ['pharmacy'] },
  { key: 'stock', label: 'Stock', roles: [...M, 'pharmacist', 'staff'], types: ['pharmacy'] },
  { key: 'reconciliation', label: 'Reconciliation', roles: [...M, 'pharmacist'], types: ['pharmacy'] },
  { key: 'lab-orders', label: 'Lab orders', roles: [...M, 'lab_technician', 'staff'], types: ['laboratory'] },
  { key: 'lab-tests', label: 'Test catalogue', roles: [...M, 'lab_technician', 'staff'], types: ['laboratory'] },
  { key: 'profile', label: 'Profile', roles: M },
  { key: 'staff', label: 'Departments & staff', roles: M },
  { key: 'services', label: 'Services', roles: M, types: CARE },
  { key: 'schedules', label: 'Working hours', roles: [...M, 'doctor', 'nurse'], types: CARE },
  { key: 'appointments', label: 'Appointments', roles: [...M, 'receptionist', 'nurse'], types: CARE },
  { key: 'queue', label: 'Queue', roles: [...M, 'receptionist', 'nurse', 'doctor'], types: CARE },
  { key: 'workload', label: 'Workload', roles: [...M, 'receptionist'], types: CARE },
  { key: 'performance', label: 'Performance', roles: M, types: CARE },
  { key: 'billing', label: 'Billing', roles: M, types: CARE },
  { key: 'insurance', label: 'Insurance', roles: [...M, 'receptionist'], types: CARE },
  { key: 'claims', label: 'Insurance claims', roles: M, types: CARE },
  { key: 'notifications', label: 'Notices sent', roles: M },
  { key: 'access-reviews', label: 'Access reviews', roles: M },
  { key: 'audit', label: 'Audit', roles: M },
];

export const canSee = (role: WorkspaceRole | null | undefined, key: TabKey, facilityType?: FacilityType | null) => {
  const tab = TABS.find((t) => t.key === key);
  if (!role || !tab?.roles.includes(role)) return false;
  return !tab.types || !facilityType || tab.types.includes(facilityType);
};

export const isManager = (role: WorkspaceRole | null | undefined) => !!role && M.includes(role);

/** The facility from the URL and the signed-in person's role there. */
export function useWorkspace() {
  const params = useParams<{ facilityId: string }>();
  const facilityId = params.facilityId;
  const profile = useFacilityProfile(facilityId);
  return { facilityId, profile, role: profile.data?.myRole ?? null };
}
