'use client';

import { PageHeader } from '@/components/dashboard/common';
import { ClaimsBoard } from '@/components/coordination/Claims';

// CC10: insurance claims across all facilities.

export default function AdminClaimsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Insurance claims" description="Claims are sent to insurers outside IsanoMed. Record each step here so amounts can be reconciled." />
      <ClaimsBoard detailHref={(id) => `/admin/claims/${id}`} />
    </div>
  );
}
