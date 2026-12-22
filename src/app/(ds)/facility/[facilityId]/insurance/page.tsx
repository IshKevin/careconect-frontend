'use client';

import { InsuranceDesk } from '@/components/coordination/InsuranceDesk';
import { useWorkspace } from '@/components/facility/ops/shared';

// CC08, CC09: reception and facility admins confirm the insurance of patients with an appointment here.

export default function FacilityInsurancePage() {
  const { facilityId } = useWorkspace();
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Confirm a patient’s coverage with the insurer and record what they said. Only an “eligible” answer with the insurer’s reference verifies it.
        The queue lists patients with an appointment at any facility where you handle insurance.
      </p>
      <InsuranceDesk facilityId={facilityId} />
    </div>
  );
}
