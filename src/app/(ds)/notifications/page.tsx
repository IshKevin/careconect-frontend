'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, errorText } from '@/components/dashboard/common';
import { when } from '@/components/platform/shared';
import { UrgentTag, openNotice, resolveLink } from '@/components/notifications/shared';
import { useInbox, useMarkAllRead, useMarkRead } from '@/hooks/useNotifications';
import { cn } from '@/lib/utils';
import type { InboxItem } from '@/types/notifications';

// Section 14: every notice sent to the signed-in person, newest first. Open to every role.

const LIMIT = 100;

export default function NotificationsPage() {
  const router = useRouter();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const inbox = useInbox({ unread: unreadOnly, limit: LIMIT });
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const unread = inbox.data?.unread ?? 0;

  const readOne = async (item: InboxItem) => {
    try {
      await markRead.mutateAsync(item.notificationId);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description={inbox.data ? (unread ? `${unread} unread` : 'All read') : 'Messages about your account, care and work.'}
        actions={
          <>
            <Button variant="outline" asChild><Link href="/notifications/preferences">Settings</Link></Button>
            <Button
              variant="outline"
              disabled={!unread || markAll.isPending}
              onClick={async () => {
                try {
                  await markAll.mutateAsync(undefined);
                  toast.success('All marked as read');
                } catch (err) {
                  toast.error(errorText(err));
                }
              }}
            >
              <CheckCheck /> Mark all read
            </Button>
          </>
        }
      />
      <Section
        flush
        title={unreadOnly ? 'Unread' : 'All notifications'}
        action={
          <div className="flex gap-1 rounded-lg bg-slate-100 p-1" role="group" aria-label="Show">
            {[{ v: false, label: 'All' }, { v: true, label: 'Unread' }].map((o) => (
              <button
                key={o.label}
                type="button"
                aria-pressed={unreadOnly === o.v}
                onClick={() => setUnreadOnly(o.v)}
                className={cn('rounded-md px-3 py-1 text-sm', unreadOnly === o.v ? 'bg-white font-medium text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900')}
              >
                {o.label}
              </button>
            ))}
          </div>
        }
      >
        {inbox.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : inbox.error ? (
          <div className="p-5"><Notice tone="error">{errorText(inbox.error, 'Notifications could not be loaded.')}</Notice></div>
        ) : !inbox.data?.items.length ? (
          <Empty icon={Bell}>{unreadOnly ? 'Nothing unread.' : 'You have no notifications yet.'}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {inbox.data.items.map((n) => {
              const target = resolveLink(n.link);
              return (
                <li key={`${n.source}-${n.notificationId}`} className={cn('flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start', !n.readAt && 'bg-brand-50/40')}>
                  <span className={cn('mt-1.5 hidden size-2 shrink-0 rounded-full sm:block', n.readAt ? 'bg-transparent' : 'bg-brand-600')} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-sm text-slate-900', !n.readAt && 'font-semibold')}>
                      {n.title}
                      {!n.readAt ? <span className="ml-2 text-xs font-medium text-brand-700">Unread</span> : null}
                    </p>
                    <p className="mt-0.5 whitespace-pre-line text-sm text-slate-700">{n.body}</p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {n.urgent ? <UrgentTag /> : null}
                      {n.facilityName ? <span>From {n.facilityName}</span> : null}
                      <span>{when(n.createdAt)}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {target ? (
                      <Button size="sm" onClick={() => openNotice(n, (id) => markRead.mutateAsync(id), (href) => router.push(href))}>
                        Open {'external' in target ? <ExternalLink aria-label="opens in a new tab" /> : null}
                      </Button>
                    ) : null}
                    {!n.readAt ? (
                      <Button size="sm" variant="outline" disabled={markRead.isPending} onClick={() => readOne(n)}>Mark read</Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
      {inbox.data && inbox.data.items.length >= LIMIT ? (
        <p className="text-xs text-muted-foreground">Showing the latest {LIMIT}.</p>
      ) : null}
    </div>
  );
}
