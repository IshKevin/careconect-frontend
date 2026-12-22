'use client';

import { BookCheck } from 'lucide-react';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useClinicalReleases } from '@/hooks/usePlatform';
import type { ReleaseState } from '@/types/platform';

// AD08: which clinical content is in use, whether a clinician approved it, and its other versions.

const STATE_TEXT: Record<ReleaseState, string> = {
  approved: 'Approved and in use',
  draft_allowed: 'Draft in use (not clinically approved)',
  draft_refused: 'Draft, so not used',
  approved_without_record: 'Marked approved but the approval record is missing, so not used',
  retired: 'Retired, so not used',
  missing: 'Not found',
};

export default function ClinicalContentPage() {
  const { data, isLoading, error } = useClinicalReleases();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Clinical content"
        description="The question lists, symptom list, medicines list and emergency rules the platform runs on. Content is changed and approved by clinicians in the clinical content repository; this page shows what is live."
      />
      {isLoading ? <Loading rows={4} /> : error || !data ? <Notice tone="error">{errorText(error, 'Clinical content could not be loaded.')}</Notice> : (
        <>
          {data.warnings.length ? (
            <Notice tone="warning">
              <ul className="list-disc space-y-1 pl-4">{data.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
            </Notice>
          ) : <Notice tone="success">All clinical content in use is approved.</Notice>}
          <p className="text-xs text-muted-foreground">
            Server: {data.environment}. Unapproved drafts are {data.draftsAllowed ? 'allowed on this server' : 'refused on this server'}.
          </p>
          {!data.content.length ? <Empty icon={BookCheck}>No clinical content configured.</Empty> : data.content.map((c) => (
            <Section key={c.key} title={c.label} description={<span className="font-mono">{c.configured}</span>} action={<StatusBadge value={c.inUse ? (c.state === 'approved' ? 'approved' : 'draft_allowed') : c.state} />}>
              <div className="space-y-3 text-sm">
                <p>{STATE_TEXT[c.state] ?? c.state}</p>
                {c.approval ? (
                  <p className="text-xs text-muted-foreground">
                    Approved by {c.approval.approvedBy ?? '—'}{c.approval.role ? ` (${c.approval.role})` : ''}{c.approval.approvedOn ? ` on ${c.approval.approvedOn}` : ''}{c.approval.scope ? `. Scope: ${c.approval.scope}` : ''}
                  </p>
                ) : null}
                {c.fingerprint ? <p className="break-all text-xs text-muted-foreground">Fingerprint: <span className="font-mono">{c.fingerprint}</span></p> : null}
                <div>
                  <p className="text-xs font-medium text-slate-700">Versions</p>
                  <ul className="mt-1 flex flex-wrap gap-2">
                    {c.versions.map((v) => (
                      <li key={v.version} className="rounded-md bg-slate-50 px-2 py-1 text-xs ring-1 ring-border">
                        <span className="font-mono">{v.version}</span> · {v.status}{v.approved ? ' · approval on file' : ''}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Section>
          ))}
        </>
      )}
    </div>
  );
}
