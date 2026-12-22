'use client';

import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { useMarkNoticeRead, useMyNotices } from '@/hooks/useFacilityOps';

// FA12: notices from the facilities the person works at.

export default function MyFacilityNoticesPage() {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const { data, isLoading, error } = useMyNotices(unreadOnly);
  const markRead = useMarkNoticeRead();

  const onRead = async (id: string) => {
    try {
      await markRead.mutateAsync(id);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Facility notices"
        description={data ? `${data.unread} unread` : 'Messages from the facilities you work at.'}
        actions={
          <Button variant="outline" onClick={() => setUnreadOnly((v) => !v)}>
            {unreadOnly ? 'Show all' : 'Unread only'}
          </Button>
        }
      />
      {isLoading ? (
        <Loading />
      ) : error ? (
        <Notice tone="error">{errorText(error, 'Notices could not be loaded.')}</Notice>
      ) : (
        <Section flush title="Notices">
          {!data?.notifications.length ? (
            <Empty icon={Bell}>No notices.</Empty>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {data.notifications.map((n) => (
                <li key={n.notificationId} className={`flex flex-wrap items-start justify-between gap-3 px-5 py-4 ${n.readAt ? '' : 'bg-sky-50/50'}`}>
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900">{n.title}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {n.facilityName} · {formatDate(n.createdAt)}
                    </div>
                    <p className="mt-2 whitespace-pre-line text-slate-700">{n.body}</p>
                    {n.link ? (
                      <Link href={n.link} className="mt-2 inline-block text-xs font-medium text-brand-600 hover:underline">Open</Link>
                    ) : null}
                  </div>
                  {!n.readAt ? (
                    <Button size="sm" variant="outline" disabled={markRead.isPending} onClick={() => onRead(n.notificationId)}>
                      Mark as read
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </Section>
      )}
    </div>
  );
}
