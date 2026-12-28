import { redirect } from 'next/navigation';

// The patient's treatment requests are listed on the Isano page.
export default function TreatmentRequestsPage() {
  redirect('/patient/isano');
}
