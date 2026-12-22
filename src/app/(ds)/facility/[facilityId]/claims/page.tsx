'use client';

import { ClaimsBoard } from '@/components/coordination/Claims';
import { useWorkspace } from '@/components/facility/ops/shared';

// CC10: this facility's insurance claims (facility admins).

export default function FacilityClaimsPage() {
  const { facilityId } = useWorkspace();
  return <ClaimsBoard facilityId={facilityId} detailHref={(id) => `/facility/${facilityId}/claims/${id}`} />;
}
