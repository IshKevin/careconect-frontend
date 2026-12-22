'use client';

import Link from 'next/link';
import { AlarmClock, ArrowRightLeft, ClipboardList, Inbox, MessageSquare, Pill, Stethoscope, Users } from 'lucide-react';
import { Loading, Notice, PageHeader, StatCard, errorText } from '@/components/dashboard/common';
import { useRole } from '@/components/clinical/shared';
import { useClinicalDashboard } from '@/hooks/useClinical';

// CL04: the clinician's day at a glance. Every number links to the list it counts.

export default function ClinicalDashboardPage() {
  const { isAdmin } = useRole();
  const { data, isLoading, error } = useClinicalDashboard();

  if (isAdmin) {
    return (
      <div className="space-y-6">
        <PageHeader title="Clinical workspace" description="Admins see every open case and can assign them." />
        <Link className="font-medium text-brand-700 underline" href="/clinical/cases">Open the case list</Link>
      </div>
    );
  }

  const tile = (href: string, node: React.ReactNode) => (
    <Link href={href} className="block rounded-2xl transition hover:ring-2 hover:ring-brand-200">{node}</Link>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Clinical workspace" description="Your cases, tasks, referrals and messages." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      {isLoading || !data ? (
        <Loading rows={3} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tile('/clinical/cases', <StatCard label="My open cases" value={data.cases.mine} hint={`${data.cases.urgent} urgent · ${data.cases.soon} soon · ${data.cases.routine} routine`} icon={Stethoscope} tone={data.cases.urgent ? 'red' : 'gray'} />)}
            {data.cases.unassignedQueue !== null
              ? tile('/clinical/cases?scope=unassigned', <StatCard label="Waiting in the queue" value={data.cases.unassignedQueue} hint="Cases nobody has taken yet" icon={Inbox} tone={data.cases.unassignedQueue ? 'amber' : 'gray'} />)
              : null}
            {tile('/clinical/cases', <StatCard label="Waiting for the patient" value={data.cases.awaitingInfo} hint="Questions not answered yet" icon={Users} tone="violet" />)}
            {tile('/clinical/tasks', <StatCard label="Open tasks" value={data.tasks.open} hint={data.tasks.overdue ? `${data.tasks.overdue} overdue` : 'None overdue'} icon={data.tasks.overdue ? AlarmClock : ClipboardList} tone={data.tasks.overdue ? 'red' : 'gray'} />)}
            {tile('/clinical/messages', <StatCard label="Unread messages" value={data.unreadMessages} icon={MessageSquare} tone={data.unreadMessages ? 'blue' : 'gray'} />)}
            {data.professional.profession === 'doctor'
              ? tile('/clinical/referrals', <StatCard label="Referrals for you" value={data.incomingReferrals} hint="Sent to you by name" icon={ArrowRightLeft} tone={data.incomingReferrals ? 'amber' : 'gray'} />)
              : null}
            {data.professional.profession === 'doctor'
              ? tile('/clinical/cases', <StatCard label="Unsigned prescriptions" value={data.draftPrescriptions} hint="Drafts you have not signed" icon={Pill} tone={data.draftPrescriptions ? 'amber' : 'gray'} />)
              : null}
          </div>
        </>
      )}
    </div>
  );
}
