'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Notice, Section, formatDate } from '@/components/dashboard/common';
import { WEEKDAYS, type Weekday } from '@/types/facility';
import { canSee, isManager, useWorkspace } from '@/components/facility/ops/shared';
import { useMyNotices } from '@/hooks/useFacilityOps';

// Section 9 overview: profile, access-review status (managers) and this facility's notices for me.

export default function FacilityOverviewPage() {
  const { facilityId, profile, role } = useWorkspace();
  const notices = useMyNotices(false);
  const f = profile.data!;
  const mine = (notices.data?.notifications ?? []).filter((n) => n.facilityId === facilityId).slice(0, 5);
  const review = f.accessReview;
  const base = `/facility/${facilityId}`;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Section
        title="Profile"
        action={canSee(role, 'profile') ? <Button asChild size="sm" variant="outline"><Link href={`${base}/profile`}>Edit</Link></Button> : undefined}
      >
        <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Registration</dt><dd>{f.registrationNumber}</dd>
          <dt className="text-muted-foreground">District</dt><dd>{f.district ?? '—'}</dd>
          <dt className="text-muted-foreground">Address</dt><dd>{f.address ?? '—'}</dd>
          <dt className="text-muted-foreground">Contact</dt><dd>{[f.contactPhone, f.contactEmail].filter(Boolean).join(' · ') || '—'}</dd>
          <dt className="text-muted-foreground">Opening hours</dt>
          <dd>
            {f.openingHours && Object.keys(f.openingHours).length ? (
              <ul>
                {(Object.keys(f.openingHours) as Weekday[]).sort().map((d) => (
                  <li key={d}>{WEEKDAYS[Number(d)]}: {f.openingHours![d]!.open.slice(0, 5)}–{f.openingHours![d]!.close.slice(0, 5)}</li>
                ))}
              </ul>
            ) : '—'}
          </dd>
        </dl>
        {f.description ? <p className="mt-4 text-sm text-slate-700">{f.description}</p> : null}
      </Section>

      <div className="space-y-6">
        {isManager(role) && review ? (
          <Section
            title="Staff access review"
            action={<Button asChild size="sm" variant="outline"><Link href={`${base}/access-reviews`}>Open</Link></Button>}
          >
            {review.overdue ? (
              <Notice tone="warning">A staff access review is overdue{review.dueAt ? ` (due ${formatDate(review.dueAt)})` : ''}.</Notice>
            ) : null}
            <dl className="mt-3 grid grid-cols-[10rem_1fr] gap-y-2 text-sm">
              <dt className="text-muted-foreground">Every</dt><dd>{review.intervalDays} days</dd>
              <dt className="text-muted-foreground">Last completed</dt><dd>{review.lastCompletedAt ? formatDate(review.lastCompletedAt) : 'Never'}</dd>
              <dt className="text-muted-foreground">Next due</dt><dd>{review.dueAt ? formatDate(review.dueAt) : 'Now'}</dd>
              <dt className="text-muted-foreground">In progress</dt><dd>{review.openReviewId ? 'Yes' : 'No'}</dd>
            </dl>
          </Section>
        ) : null}

        <Section title="My notices from this facility" action={<Button asChild size="sm" variant="outline"><Link href="/facility/notifications">All notices</Link></Button>}>
          {!mine.length ? (
            <p className="text-sm text-muted-foreground">No notices.</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {mine.map((n) => (
                <li key={n.notificationId}>
                  <div className={n.readAt ? 'text-slate-700' : 'font-medium text-slate-900'}>{n.title}</div>
                  <div className="text-xs text-muted-foreground">{formatDate(n.createdAt)}</div>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </div>
  );
}
