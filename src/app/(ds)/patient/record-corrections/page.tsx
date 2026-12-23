import { InMobileApp } from '@/components/dashboard/InMobileApp';

// PA10 is in the mobile app; notices about a correction decision link here.
export default function RecordCorrectionsInAppPage() {
  return (
    <InMobileApp
      title="Corrections to my record"
      description="Asking for a correction, and the answer from your care team."
      items={['Asking for something in your record to be corrected', 'The decision on each request, and any notes added to your record']}
      related={[{ href: '/patient/timeline', label: 'your health timeline' }]}
    />
  );
}
