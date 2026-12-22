'use client';

import { useParams } from 'next/navigation';
import FacilityWorkspace from '@/components/facility/FacilityWorkspace';

export default function AdminFacilityDetailPage() {
  const { facilityId } = useParams<{ facilityId: string }>();
  return <FacilityWorkspace facilityId={facilityId} backHref="/admin/facilities" />;
}
