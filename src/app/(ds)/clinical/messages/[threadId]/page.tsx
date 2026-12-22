'use client';

import { useParams } from 'next/navigation';
import { ThreadView } from '@/components/clinical/Messages';

export default function ClinicalThreadPage() {
  const { threadId } = useParams<{ threadId: string }>();
  return <ThreadView side="clinical" threadId={threadId} />;
}
