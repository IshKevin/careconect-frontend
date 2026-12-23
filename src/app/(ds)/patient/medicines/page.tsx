import { InMobileApp } from '@/components/dashboard/InMobileApp';

// PD02–PD05 are in the mobile app; notices about them link here.
export default function MedicinesInAppPage() {
  return (
    <InMobileApp
      title="Medicines"
      description="Reminders, doses, side effects and refill requests."
      items={[
        'Medicine reminders and the doses you logged',
        'Reporting a side effect, and your doctor\'s answer',
        'Refill requests and their status',
      ]}
      related={[
        { href: '/patient/prescriptions', label: 'your prescriptions' },
        { href: '/patient/medications', label: 'your medicines list' },
      ]}
    />
  );
}
