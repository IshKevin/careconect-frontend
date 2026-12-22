'use client';

import FacilityWorkspace from '@/components/facility/FacilityWorkspace';
import { useWorkspace } from '@/components/facility/ops/shared';

// PF09/PF10 departments and staff, reused inside the section 9 workspace.

export default function FacilityStaffPage() {
  const { facilityId } = useWorkspace();
  return <FacilityWorkspace facilityId={facilityId} />;
}
