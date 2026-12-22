'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loading } from '@/components/dashboard/common';
import { MessagesInbox } from '@/components/clinical/Messages';

// CL16: clinician inbox. ?patient=&case= (from a case page) opens a new message to that patient.
export default function ClinicalMessagesPage() {
  return (
    <Suspense fallback={<Loading rows={3} />}>
      <Inbox />
    </Suspense>
  );
}

function Inbox() {
  const params = useSearchParams();
  const patientUserId = params.get('patient') ?? undefined;
  const caseId = params.get('case') ?? undefined;
  return <MessagesInbox side="clinical" preset={patientUserId ? { patientUserId, caseId } : undefined} />;
}
