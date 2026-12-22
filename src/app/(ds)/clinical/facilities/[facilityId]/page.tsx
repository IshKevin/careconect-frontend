'use client';

import { useParams } from 'next/navigation';
import FacilityWorkspace from '@/components/facility/FacilityWorkspace';

export default function ClinicalFacilityDetailPage() {
  const { facilityId } = useParams<{ facilityId: string }>();
  return <FacilityWorkspace facilityId={facilityId} backHref="/clinical/facilities" />;
}
