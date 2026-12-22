import { BadgeCheck } from 'lucide-react';

// PA02: where a record item came from and whether a clinician has checked it.
export default function RecordSource({ item }: { item: object }) {
  const { source, verificationStatus } = item as { source?: string; verificationStatus?: string };
  if (verificationStatus === 'verified') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-700">
        <BadgeCheck className="size-3.5" /> Checked by a clinician
      </span>
    );
  }
  return (
    <span className="text-xs text-muted-foreground">
      {source === 'clinician' ? 'Added by a clinician' : 'Added by you'} · not checked yet
    </span>
  );
}
