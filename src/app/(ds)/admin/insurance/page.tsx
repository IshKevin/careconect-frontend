'use client';

import { PageHeader } from '@/components/dashboard/common';
import { InsuranceDesk } from '@/components/coordination/InsuranceDesk';

// CC08, CC09: platform admins confirm patients' insurance with the insurer and record it.

export default function AdminInsurancePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Insurance checks"
        description="Confirm a patient’s coverage with the insurer (by phone, portal, card or letter) and record what they said. Only an “eligible” answer with the insurer’s reference verifies it."
      />
      <InsuranceDesk />
    </div>
  );
}
