'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { field, runWith, when } from '@/components/clinical/shared';
import { useClinicalMutation, useSafetyEvents } from '@/hooks/useClinical';
import { reviewSafetyEvent } from '@/lib/api/clinical';
import { SAFETY_EVENT_LABEL, SAFETY_OUTCOME_LABEL, type SafetyEvent, type SafetyOutcome } from '@/types/clinical';

// CL20: closed emergencies, rejected or corrected AI summaries, amended assessments, cancelled
// prescriptions, escalations and declined referrals, for review. Someone else reviews your own actions.

export default function SafetyReviewPage() {
  const [reviewed, setReviewed] = useState<'no' | 'yes' | 'all'>('no');
  const { data, isLoading, error } = useSafetyEvents(reviewed);
  return (
    <div className="space-y-6">
      <PageHeader title="Safety review" description="Clinical overrides and safety events. Each is reviewed once." />
      <div className="flex gap-2">
        {(['no', 'yes', 'all'] as const).map((v) => (
          <Button key={v} size="sm" variant={reviewed === v ? 'default' : 'outline'} onClick={() => setReviewed(v)}>
            {v === 'no' ? 'Not reviewed' : v === 'yes' ? 'Reviewed' : 'All'}
          </Button>
        ))}
      </div>
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      <Section title="Events">
        {isLoading ? (
          <Loading rows={3} />
        ) : !data?.length ? (
          <Empty icon={ShieldAlert}>Nothing here.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {data.map((e) => <EventRow key={`${e.eventType}:${e.eventRef}`} e={e} />)}
          </ul>
        )}
      </Section>
    </div>
  );
}

function EventRow({ e }: { e: SafetyEvent }) {
  const [open, setOpen] = useState(false);
  const [outcome, setOutcome] = useState<SafetyOutcome>('no_issue');
  const [notes, setNotes] = useState('');
  const review = useClinicalMutation(() => reviewSafetyEvent({ eventType: e.eventType, eventRef: e.eventRef, outcome, notes: notes.trim() || undefined }));
  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (outcome !== 'no_issue' && !notes.trim()) return toast.error('Describe the action needed');
    await runWith(review.mutateAsync(undefined), 'Review saved', () => setOpen(false));
  };
  return (
    <li className="space-y-2 py-3 text-sm first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-slate-900">{SAFETY_EVENT_LABEL[e.eventType]}</span>
        <span className="text-xs text-muted-foreground">{when(e.at)}{e.actorName ? ` · by ${e.actorName}` : ''}</span>
        {e.review ? <StatusBadge value={e.review.outcome} /> : null}
      </div>
      <p className="text-slate-700">{e.summary}</p>
      {e.review ? (
        <p className="text-xs text-muted-foreground">
          Reviewed by {e.review.reviewer ?? '—'} {when(e.review.at)}: {SAFETY_OUTCOME_LABEL[e.review.outcome]}{e.review.notes ? ` · ${e.review.notes}` : ''}
        </p>
      ) : open ? (
        <form onSubmit={submit} className="space-y-2 rounded-lg border border-border bg-slate-50/60 p-3">
          <select className={field} value={outcome} onChange={(ev) => setOutcome(ev.target.value as SafetyOutcome)} aria-label="Outcome">
            {(Object.keys(SAFETY_OUTCOME_LABEL) as SafetyOutcome[]).map((o) => <option key={o} value={o}>{SAFETY_OUTCOME_LABEL[o]}</option>)}
          </select>
          <textarea className={`${field} min-h-16`} value={notes} onChange={(ev) => setNotes(ev.target.value)} maxLength={2000} placeholder={outcome === 'no_issue' ? 'Notes (optional)' : 'What needs to happen (required)'} aria-label="Notes" />
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={review.isPending}>Save review</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      ) : (
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>Review</Button>
      )}
    </li>
  );
}
