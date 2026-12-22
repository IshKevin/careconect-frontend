'use client';

import { useParams } from 'next/navigation';
import { ThreadView } from '@/components/clinical/Messages';

export default function PatientThreadPage() {
  const { threadId } = useParams<{ threadId: string }>();
  return <ThreadView side="patient" threadId={threadId} />;
}
