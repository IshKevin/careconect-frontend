'use client';

import { useState } from 'react';
import { ToggleLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { ConfirmChange, when, words } from '@/components/platform/shared';
import { useFeatureFlags, useFlagHistory, usePlatformMutation } from '@/hooks/usePlatform';
import * as PA from '@/lib/api/platform';
import { AUDIENCE_TYPES, type FeatureFlag, type FeatureFlagChange } from '@/types/platform';

// AD14: switch a feature off for everyone, or limit it to some account types, without a release.

const audienceText = (a: string[] | null) => (a && a.length ? `Only ${a.map(words).join(', ')}` : 'Everyone');

type Edit = { flag: FeatureFlag; enabled: boolean; audience: string[] };

export default function FeatureFlagsPage() {
  const { data, isLoading, error } = useFeatureFlags();
  const [edit, setEdit] = useState<Edit | null>(null);
  const [historyKey, setHistoryKey] = useState<string | null>(null);
  const [revert, setRevert] = useState<FeatureFlagChange | null>(null);
  const save = usePlatformMutation((input: { key: string; enabled: boolean; audience: string[] | null; expectedVersion: number; reason: string; password?: string }) =>
    PA.setFlag(input.key, input));
  const undo = usePlatformMutation((input: { changeId: string; reason: string; password?: string }) => PA.revertFlagChange(input.changeId, input));

  return (
    <div className="space-y-6">
      <PageHeader title="Feature switches" description="Turn a feature off at once if it causes problems, or offer it only to some kinds of account. Every change is kept, and can be undone." />
      {isLoading ? <Loading rows={4} /> : error || !data ? <Notice tone="error">{errorText(error, 'Feature switches could not be loaded.')}</Notice> : !data.length ? (
        <Empty icon={ToggleLeft}>No feature switches.</Empty>
      ) : (
        <Section flush title="Features">
          <ul className="divide-y divide-border">
            {data.map((f) => (
              <li key={f.key} className="space-y-3 px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900">{f.description}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      <span className="font-mono">{f.key}</span> · {f.enabled ? audienceText(f.audience) : 'Off for everyone'} · version {f.version}, changed {when(f.updatedAt)}
                    </p>
                  </div>
                  <span className="flex items-center gap-2">
                    <StatusBadge value={f.enabled ? (f.audience?.length ? 'limited' : 'active') : 'off'} />
                    <Button size="sm" variant="outline" onClick={() => setEdit({ flag: f, enabled: f.enabled, audience: f.audience ?? [] })}>Change</Button>
                    <Button size="sm" variant="ghost" onClick={() => setHistoryKey(historyKey === f.key ? null : f.key)}>{historyKey === f.key ? 'Hide history' : 'History'}</Button>
                  </span>
                </div>
                {historyKey === f.key ? <History flagKey={f.key} onRevert={setRevert} /> : null}
              </li>
            ))}
          </ul>
        </Section>
      )}

      <ConfirmChange
        open={!!edit}
        onOpenChange={(o) => !o && setEdit(null)}
        title={edit ? `Change “${edit.flag.description}”` : ''}
        needsPassword
        confirmLabel="Save"
        onConfirm={async (c) => {
          if (!edit) return;
          await save.mutateAsync({ key: edit.flag.key, enabled: edit.enabled, audience: edit.enabled && edit.audience.length ? edit.audience : null, expectedVersion: edit.flag.version, ...c });
        }}
      >
        {edit ? (
          <div className="space-y-3 text-sm">
            <div className="flex gap-4">
              <label className="flex items-center gap-2"><input type="radio" checked={edit.enabled} onChange={() => setEdit({ ...edit, enabled: true })} /> On</label>
              <label className="flex items-center gap-2"><input type="radio" checked={!edit.enabled} onChange={() => setEdit({ ...edit, enabled: false })} /> Off for everyone</label>
            </div>
            {edit.enabled ? (
              <fieldset className="space-y-1">
                <legend className="font-medium text-slate-700">Who gets it</legend>
                <p className="text-xs text-muted-foreground">Leave all unticked for everyone.</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {AUDIENCE_TYPES.map((a) => (
                    <label key={a} className="flex items-center gap-1.5 capitalize">
                      <input type="checkbox" checked={edit.audience.includes(a)}
                        onChange={(e) => setEdit({ ...edit, audience: e.target.checked ? [...edit.audience, a] : edit.audience.filter((x) => x !== a) })} />
                      {words(a)}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}
          </div>
        ) : null}
      </ConfirmChange>

      <ConfirmChange
        open={!!revert}
        onOpenChange={(o) => !o && setRevert(null)}
        title="Undo this change"
        description={revert ? `Puts the switch back to ${revert.previousEnabled ? audienceText(revert.previousAudience) : 'off for everyone'}, as a new change.` : undefined}
        needsPassword
        confirmLabel="Undo"
        onConfirm={async (c) => { if (revert) await undo.mutateAsync({ changeId: revert.changeId, ...c }); }}
      />
    </div>
  );
}

function History({ flagKey, onRevert }: { flagKey: string; onRevert: (c: FeatureFlagChange) => void }) {
  const { data, isLoading, error } = useFlagHistory(flagKey);
  if (isLoading) return <Loading rows={2} />;
  if (error) return <Notice tone="error">{errorText(error)}</Notice>;
  if (!data?.length) return <p className="text-xs text-muted-foreground">Not changed since it was set up.</p>;
  return (
    <ol className="space-y-2 rounded-lg bg-slate-50 p-3 text-xs ring-1 ring-border">
      {data.map((c) => (
        <li key={c.changeId} className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="font-medium">Version {c.version}</span> · {when(c.changedAt)} ·{' '}
            {c.enabled ? audienceText(c.audience) : 'Off for everyone'}
            <span className="text-muted-foreground"> (was {c.previousEnabled === null ? '—' : c.previousEnabled ? audienceText(c.previousAudience) : 'off'})</span>
            <div className="text-slate-600">“{c.reason}”{c.revertsChangeId ? ' · undid an earlier change' : ''}</div>
          </div>
          {c.previousEnabled !== null ? <Button size="sm" variant="outline" onClick={() => onRevert(c)}>Undo</Button> : null}
        </li>
      ))}
    </ol>
  );
}
