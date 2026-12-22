'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { HeartHandshake } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/textarea';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { Field, FormDialog, SELECT, fieldProps, when, words } from '@/components/coordination/shared';
import { useCoordinationMutation, useSponsorHistory, useSponsorQueue } from '@/hooks/useCoordination';
import * as CC from '@/lib/api/coordination';
import {
  SPONSOR_DECISIONS_FROM,
  SPONSOR_STATUS_TEXT,
  type SponsorDecision,
  type SponsorQueueRow,
  type SponsorStatus,
} from '@/types/coordination';

// CC04: sponsors say who they are; an admin verifies them. An unverified sponsor never gets medical
// access, and an organization sponsors nobody until it is verified.

const FILTERS: (SponsorStatus | 'all')[] = ['pending', 'unverified', 'verified', 'rejected', 'suspended', 'all'];
const DECISION_LABEL: Record<SponsorDecision, string> = { verify: 'Verify', reject: 'Reject', suspend: 'Suspend', reinstate: 'Reinstate' };
const DECISION_HELP: Record<SponsorDecision, string> = {
  verify: 'The sponsor can be given medical access by patients, and an organization can sponsor patients.',
  reject: 'The sponsor cannot ask to sponsor anyone. They can correct their details and ask again.',
  suspend: 'Medical access given by patients stops working, and the sponsor cannot ask to sponsor anyone.',
  reinstate: 'The sponsor goes back to “waiting for review”. Verify them again to restore access.',
};
const needsNote = (d: SponsorDecision) => d === 'reject' || d === 'suspend';

export default function SponsorVerificationPage() {
  const [status, setStatus] = useState<SponsorStatus | 'all'>('pending');
  const { data, isLoading, error } = useSponsorQueue(status);
  const [open, setOpen] = useState<string | null>(null);
  const [deciding, setDeciding] = useState<{ row: SponsorQueueRow; decision: SponsorDecision } | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Sponsor verification" description="Check who each sponsor is. Patients can give medical access only to verified sponsors." />
      <div className="w-56 space-y-1">
        <label htmlFor="sponsor-status" className="block text-sm font-medium text-slate-700">Status</label>
        <select id="sponsor-status" className={SELECT} value={status} onChange={(e) => setStatus(e.target.value as SponsorStatus | 'all')}>
          {FILTERS.map((s) => <option key={s} value={s}>{s === 'all' ? 'All' : SPONSOR_STATUS_TEXT[s]}</option>)}
        </select>
      </div>

      {isLoading ? <Loading rows={4} /> : error || !data ? (
        <Notice tone="error">{errorText(error, 'Sponsors could not be loaded.')}</Notice>
      ) : !data.length ? (
        <Empty icon={HeartHandshake}>No sponsors with this status.</Empty>
      ) : (
        <Section flush title="Sponsors" description={`${data.length} shown`}>
          <ul className="divide-y divide-border">
            {data.map((s) => (
              <li key={s.userId} className="space-y-3 px-5 py-4 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                      {s.sponsorType === 'organization' ? s.organizationName ?? 'Organization (no name given)' : s.name ?? s.email}
                      <StatusBadge value={s.status} label={SPONSOR_STATUS_TEXT[s.status]} />
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {s.sponsorType === 'organization' ? `Organization · account of ${s.name ?? s.email}` : 'Individual'} · {s.email} · {s.activeLinks} active patient link(s)
                    </p>
                    <p className="text-xs text-slate-700">
                      {s.registrationNumber ? `Registration ${s.registrationNumber} · ` : s.sponsorType === 'organization' ? 'No registration number · ' : ''}
                      {s.country ? `Country ${s.country} · ` : ''}
                      {s.evidenceReference ? `Evidence: ${s.evidenceReference} · ` : ''}
                      Submitted {when(s.submittedAt)}
                    </p>
                    {s.decisionNote ? <p className="text-xs text-slate-700">Last decision note: {s.decisionNote}</p> : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(SPONSOR_DECISIONS_FROM) as SponsorDecision[])
                      .filter((d) => SPONSOR_DECISIONS_FROM[d].includes(s.status))
                      .map((d) => (
                        <Button key={d} size="sm" variant={d === 'verify' ? 'default' : 'outline'} onClick={() => setDeciding({ row: s, decision: d })}>
                          {DECISION_LABEL[d]}
                        </Button>
                      ))}
                    <Button size="sm" variant="ghost" aria-expanded={open === s.userId} onClick={() => setOpen(open === s.userId ? null : s.userId)}>
                      {open === s.userId ? 'Hide history' : 'History'}
                    </Button>
                  </div>
                </div>
                {open === s.userId ? <History userId={s.userId} /> : null}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {deciding ? <DecisionDialog row={deciding.row} decision={deciding.decision} onClose={() => setDeciding(null)} /> : null}
    </div>
  );
}

function History({ userId }: { userId: string }) {
  const { data, isLoading, error } = useSponsorHistory(userId);
  if (isLoading) return <Loading rows={2} />;
  if (error) return <Notice tone="error">{errorText(error)}</Notice>;
  if (!data?.length) return <p className="text-xs text-muted-foreground">No history yet.</p>;
  return (
    <ol className="space-y-1.5 rounded-lg bg-slate-50 p-3 text-xs ring-1 ring-border">
      {data.map((h, i) => (
        <li key={i}>
          <span className="font-medium capitalize">{words(h.action)}</span> → {SPONSOR_STATUS_TEXT[h.toStatus] ?? h.toStatus} · {when(h.at)}
          {h.note ? <span className="block text-slate-600">“{h.note}”</span> : null}
        </li>
      ))}
    </ol>
  );
}

function DecisionDialog({ row, decision, onClose }: { row: SponsorQueueRow; decision: SponsorDecision; onClose: () => void }) {
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const decide = useCoordinationMutation(() => CC.decideSponsor(row.userId, { decision, note: note.trim() || undefined }));
  const orgWithoutNumber = decision === 'verify' && row.sponsorType === 'organization' && !row.registrationNumber;

  const submit = async () => {
    if (needsNote(decision) && note.trim().length < 5) return setNoteError('Say why, in at least 5 characters.');
    setNoteError(undefined);
    setError(null);
    try {
      await decide.mutateAsync(undefined);
      toast.success(`Sponsor ${decision === 'verify' ? 'verified' : decision === 'reinstate' ? 'reinstated' : decision === 'reject' ? 'rejected' : 'suspended'}`);
      onClose();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <FormDialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={`${DECISION_LABEL[decision]} ${row.organizationName ?? row.name ?? row.email}`}
      description={DECISION_HELP[decision]}
      submitLabel={DECISION_LABEL[decision]}
      destructive={decision === 'reject' || decision === 'suspend'}
      busy={decide.isPending}
      error={error}
      onSubmit={submit}
    >
      {orgWithoutNumber ? <Notice tone="warning">This organization has no registration number. Ask them to add it before verifying.</Notice> : null}
      <Field id="sponsor-note" label={needsNote(decision) ? 'Reason (required)' : 'Note (optional)'} hint="The sponsor sees this note." error={noteError}>
        <Textarea {...fieldProps('sponsor-note', noteError, true)} rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} autoFocus />
      </Field>
    </FormDialog>
  );
}
