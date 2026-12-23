'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Loading, PageHeader, Section, errorText } from '@/components/dashboard/common';
import { when } from '@/components/platform/shared';
import { UrgentTag, openNotice, resolveLink } from '@/components/notifications/shared';
import { useInbox, useMarkAllRead, useMarkRead } from '@/hooks/useNotifications';
import { cn } from '@/lib/utils';
import type { InboxItem } from '@/types/notifications';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/notifications';

// Section 14: every notice sent to the signed-in person, newest first. Open to every role.

const LIMIT = 100;

export default function NotificationsPage() {
  const t = useT(text);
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
        title={t('title')}
        description={inbox.data ? (unread ? t('unreadCount', { count: unread }) : t('allRead')) : t('description')}
        actions={
          <>
            <Button variant="outline" className="h-11" asChild><Link href="/notifications/preferences">{t('settings')}</Link></Button>
            <Button
              variant="outline"
              className="h-11"
              disabled={!unread || markAll.isPending}
              onClick={async () => {
                try {
                  await markAll.mutateAsync(undefined);
                  toast.success(t('allMarkedRead'));
                } catch (err) {
                  toast.error(errorText(err));
                }
              }}
            >
              <CheckCheck aria-hidden /> {t('markAllRead')}
            </Button>
          </>
        }
      />
      <Section
        flush
        title={unreadOnly ? t('filterUnread') : t('allNotifications')}
        action={
          <div className="flex gap-1 rounded-lg bg-slate-100 p-1" role="group" aria-label={t('show')}>
            {[{ v: false, label: t('filterAll') }, { v: true, label: t('filterUnread') }].map((o) => (
              <button
                key={o.label}
                type="button"
                aria-pressed={unreadOnly === o.v}
                onClick={() => setUnreadOnly(o.v)}
                className={cn('min-h-11 rounded-md px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', unreadOnly === o.v ? 'bg-white font-medium text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900')}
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
          <ErrorState error={inbox.error} message={errorText(inbox.error, t('loadFailed'))} onRetry={() => inbox.refetch()} />
        ) : !inbox.data?.items.length ? (
          <Empty
            icon={Bell}
            action={unreadOnly ? <Button variant="outline" className="h-11" onClick={() => setUnreadOnly(false)}>{t('showAll')}</Button> : undefined}
          >
            {unreadOnly ? t('emptyUnread') : t('emptyAll')}
          </Empty>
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
                      {!n.readAt ? <span className="ml-2 text-xs font-medium text-brand-700">{t('unread')}</span> : null}
                    </p>
                    <p className="mt-0.5 whitespace-pre-line text-sm text-slate-700">{n.body}</p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {n.urgent ? <UrgentTag /> : null}
                      {n.facilityName ? <span>{t('from', { facility: n.facilityName })}</span> : null}
                      <span>{when(n.createdAt)}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {target ? (
                      <Button size="sm" className="h-11" onClick={() => openNotice(n, (id) => markRead.mutateAsync(id), (href) => router.push(href))}>
                        {t('open')} {'external' in target ? <ExternalLink aria-label={t('opensNewTab')} /> : null}
                      </Button>
                    ) : null}
                    {!n.readAt ? (
                      <Button size="sm" variant="outline" className="h-11" disabled={markRead.isPending} onClick={() => readOne(n)}>{t('markRead')}</Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
      {inbox.data && inbox.data.items.length >= LIMIT ? (
        <p className="text-xs text-muted-foreground">{t('showingLatest', { count: LIMIT })}</p>
      ) : null}
    </div>
  );
}
