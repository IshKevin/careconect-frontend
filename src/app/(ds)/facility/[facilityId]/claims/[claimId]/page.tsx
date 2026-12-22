'use client';

import { useParams } from 'next/navigation';
import { ClaimDetailView } from '@/components/coordination/Claims';

export default function FacilityClaimPage() {
  const { facilityId, claimId } = useParams<{ facilityId: string; claimId: string }>();
  return <ClaimDetailView claimId={claimId} backHref={`/facility/${facilityId}/claims`} />;
}
