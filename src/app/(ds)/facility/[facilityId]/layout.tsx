'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Loading, Notice, StatusBadge, errorText } from '@/components/dashboard/common';
import { TABS, canSee, label, useWorkspace, type TabKey } from '@/components/facility/ops/shared';
import { cn } from '@/lib/utils';

// Section 9: the facility workspace shell. Tabs follow the person's role at this facility.

export default function FacilityWorkspaceLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { facilityId, profile, role } = useWorkspace();
  const base = `/facility/${facilityId}`;
  const current = (pathname.slice(base.length).split('/')[1] ?? '') as TabKey;

  if (profile.isLoading) return <Loading />;
  if (profile.error || !profile.data) {
    return (
      <div className="space-y-4">
        <Notice tone="error">{errorText(profile.error, 'This facility could not be opened. You may not be an active member.')}</Notice>
        <Button asChild variant="outline"><Link href="/facility">Back to my facilities</Link></Button>
      </div>
    );
  }
  const f = profile.data;
  const tabs = TABS.filter((t) => canSee(role, t.key, f.facilityType));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <Link href="/facility" className="text-xs text-muted-foreground hover:underline">← My facilities</Link>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{f.name}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="capitalize">{label(f.facilityType)}</span>
            {f.organizationName ? <span>· {f.organizationName}</span> : null}
            <StatusBadge value={f.verificationStatus} />
            {role ? <span className="capitalize">· You: {label(role)}</span> : null}
          </p>
        </div>
      </div>

      {f.verificationStatus === 'suspended' ? (
        <Notice tone="warning">
          This facility is suspended{f.suspensionReason ? `: ${f.suspensionReason}` : ''}. Only a platform admin can reinstate it.
        </Notice>
      ) : null}

      <nav className="-mx-1 flex gap-1 overflow-x-auto border-b border-border pb-px" aria-label="Facility workspace">
        {tabs.map((t) => (
          <Link
            key={t.key || 'overview'}
            href={t.key ? `${base}/${t.key}` : base}
            className={cn(
              'whitespace-nowrap rounded-t-lg px-3 py-2 text-sm font-medium',
              current === t.key ? 'border-b-2 border-brand-600 text-slate-900' : 'text-muted-foreground hover:text-slate-900',
            )}
            aria-current={current === t.key ? 'page' : undefined}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {canSee(role, current, f.facilityType) ? children : <Notice tone="info">Your role at this facility does not include this page.</Notice>}
    </div>
  );
}
