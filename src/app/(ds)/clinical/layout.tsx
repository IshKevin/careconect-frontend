import { ProfessionalBanner } from '@/components/clinical/shared';

// Section 8 clinical workspace (doctors, nurses; admins for case oversight).
export default function ClinicalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ProfessionalBanner />
      {children}
    </>
  );
}
