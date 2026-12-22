'use client';

import { MessagesInbox } from '@/components/clinical/Messages';

// PC06 / CL16: secure messages with the clinicians who care for the patient.
export default function PatientMessagesPage() {
  return <MessagesInbox side="patient" />;
}
