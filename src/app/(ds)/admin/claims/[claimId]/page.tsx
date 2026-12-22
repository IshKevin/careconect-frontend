'use client';

import { useParams } from 'next/navigation';
import { ClaimDetailView } from '@/components/coordination/Claims';

export default function AdminClaimPage() {
  const { claimId } = useParams<{ claimId: string }>();
  return <ClaimDetailView claimId={claimId} backHref="/admin/claims" />;
}
