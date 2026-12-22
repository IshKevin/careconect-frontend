'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/textarea';
import { DataTable, Empty, Loading, Notice, Section, StatusBadge, errorText, formatDate } from '@/components/dashboard/common';
import { LABEL, label, useWorkspace } from '@/components/facility/ops/shared';
import { useAccessReview, useAccessReviewMutations, useAccessReviews } from '@/hooks/useFacilityOps';
import type { AccessReviewItem } from '@/types/facility';

// FA13: periodic staff access review. Every active or suspended member is kept or removed, with a reason for removal.
// Nobody decides on their own access, and only a platform admin decides on facility admins.

export default function FacilityAccessReviewsPage() {
  const { facilityId, role } = useWorkspace();
  const list = useAccessReviews(facilityId);
  const m = useAccessReviewMutations(facilityId);
  const openId = list.data?.status.openReviewId ?? undefined;
  const [viewId, setViewId] = useState<string | undefined>(undefined);
  const reviewId = viewId ?? openId;
  const review = useAccessReview(facilityId, reviewId);
  const [notes, setNotes] = useState('');

  const isOpen = !!review.data && !review.data.completedAt;
  const undecided = (review.data?.items ?? []).filter((i) => !i.decision).length;

  const whoDecides = (i: AccessReviewItem) => {
    if (i.isYou) return 'Another manager decides on your own access.';
    if (i.roleAtReview === 'facility_admin' && role !== 'platform_admin') return 'A platform admin decides on facility admins.';
    return null;
  };

  const onStart = async () => {
    try {
      const r = await m.start.mutateAsync();
      setViewId(r.reviewId);
      toast.success(`Review started with ${r.items} member(s).`);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const onDecide = async (i: AccessReviewItem, decision: 'keep' | 'remove') => {
    let note: string | undefined;
    if (decision === 'remove') {
      note = window.prompt(`Why should ${i.name ?? i.email} lose access?`)?.trim();
      if (!note) return;
    }
    try {
      await m.decide.mutateAsync({ reviewId: reviewId!, membershipId: i.membershipId, decision, note });
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const onComplete = async () => {
    try {
      const r = await m.complete.mutateAsync({ reviewId: reviewId!, notes: notes.trim() || undefined });
      toast.success(`Review complete: ${r.kept} kept, ${r.removed} removed.`);
      setNotes('');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  if (list.isLoading) return <Loading />;
  if (list.error || !list.data) return <Notice tone="error">{errorText(list.error, 'Access reviews could not be loaded.')}</Notice>;
  const status = list.data.status;

  return (
    <div className="space-y-6">
      {status.overdue ? (
        <Notice tone="warning">A review is overdue{status.dueAt ? ` (due ${formatDate(status.dueAt)})` : ''}. Reviews are due every {status.intervalDays} days.</Notice>
      ) : (
        <Notice tone="info">Reviews are due every {status.intervalDays} days. Next due: {status.dueAt ? formatDate(status.dueAt) : 'now'}.</Notice>
      )}

      {reviewId && review.data ? (
        <Section
          flush
          title={isOpen ? 'Review in progress' : `Review completed ${formatDate(review.data.completedAt)}`}
          description={`Started ${formatDate(review.data.startedAt)}${isOpen ? ` · ${undecided} still to decide` : ''}`}
          action={viewId && viewId !== openId ? <Button size="sm" variant="outline" onClick={() => setViewId(undefined)}>Close</Button> : undefined}
        >
          <DataTable>
            <thead>
              <tr><th>Member</th><th>Role</th><th>Status</th><th>Last sign-in</th><th>Decision</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {review.data.items.map((i) => {
                const blocked = whoDecides(i);
                return (
                  <tr key={i.membershipId}>
                    <td>
                      <div className="font-medium text-slate-900">{i.name ?? i.email}{i.isYou ? ' (you)' : ''}</div>
                      <div className="text-xs text-muted-foreground">{i.email}</div>
                    </td>
                    <td className="capitalize">
                      {label(i.roleAtReview)}
                      {i.currentRole !== i.roleAtReview ? <div className="text-xs text-muted-foreground">now {label(i.currentRole)}</div> : null}
                    </td>
                    <td><StatusBadge value={i.currentStatus} /></td>
                    <td className="whitespace-nowrap">{i.lastLoginAt ? formatDate(i.lastLoginAt) : 'Never'}</td>
                    <td>
                      {i.decision ? <StatusBadge value={i.decision} /> : <span className="text-xs text-muted-foreground">Not decided</span>}
                      {i.note ? <div className="mt-1 max-w-56 text-xs text-muted-foreground">{i.note}</div> : null}
                    </td>
                    <td className="text-right">
                      {isOpen ? (
                        blocked ? (
                          <span className="text-xs text-muted-foreground">{blocked}</span>
                        ) : (
                          <span className="inline-flex gap-2">
                            <Button size="sm" variant={i.decision === 'keep' ? 'default' : 'outline'} disabled={m.decide.isPending} onClick={() => onDecide(i, 'keep')}>Keep</Button>
                            <Button size="sm" variant={i.decision === 'remove' ? 'destructive' : 'ghost'} disabled={m.decide.isPending} onClick={() => onDecide(i, 'remove')}>Remove</Button>
                          </span>
                        )
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </DataTable>
          {isOpen ? (
            <div className="space-y-3 border-t border-border p-5">
              <label className="block space-y-1.5">
                <span className={LABEL}>Notes (optional)</span>
                <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} />
              </label>
              <div className="flex items-center justify-end gap-3">
                {undecided ? <span className="text-xs text-muted-foreground">Decide every member before completing.</span> : null}
                <Button disabled={!!undecided || m.complete.isPending} onClick={onComplete}>Complete review</Button>
              </div>
              <p className="text-xs text-muted-foreground">Completing removes access for everyone marked “remove”.</p>
            </div>
          ) : review.data.notes ? (
            <p className="border-t border-border p-5 text-sm text-slate-700">{review.data.notes}</p>
          ) : null}
        </Section>
      ) : reviewId && review.isLoading ? (
        <Loading />
      ) : null}

      <Section
        flush
        title="Past reviews"
        action={!openId ? <Button size="sm" disabled={m.start.isPending} onClick={onStart}>Start a review</Button> : undefined}
      >
        {!list.data.reviews.length ? (
          <Empty icon={ShieldCheck}>No reviews yet.</Empty>
        ) : (
          <DataTable>
            <thead>
              <tr><th>Started</th><th>Completed</th><th>Notes</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {list.data.reviews.map((r) => (
                <tr key={r.reviewId}>
                  <td className="whitespace-nowrap">{formatDate(r.startedAt)}</td>
                  <td className="whitespace-nowrap">{r.completedAt ? formatDate(r.completedAt) : <StatusBadge value="in_progress" />}</td>
                  <td className="max-w-md truncate">{r.notes ?? '—'}</td>
                  <td className="text-right"><Button size="sm" variant="outline" onClick={() => setViewId(r.reviewId)}>View</Button></td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}
