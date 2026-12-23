'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { errorText } from '@/components/dashboard/common';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useInbox, useMarkAllRead, useMarkRead } from '@/hooks/useNotifications';
import { UrgentTag, openNotice, timeAgo } from './shared';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/notifications';
import common from '@/i18n/messages/common';

// Section 14: the bell in the top bar, for every signed-in person. Checks for new notices every minute.

const SHOWN = 8;

export default function NotificationBell() {
  const t = useT(text);
  const tc = useT(common);
  const router = useRouter();
  const inbox = useInbox({ limit: SHOWN }, true);
  const markRead = useMarkRead();
  const markAll = useMarkAllRead();
  const unread = inbox.data?.unread ?? 0;
  const items = inbox.data?.items ?? [];

  const label = unread ? t('bellLabelUnread', { count: unread }) : t('bellLabel');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="relative grid size-11 place-items-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={label}
        title={label}
      >
        <Bell className="size-5" aria-hidden />
        {unread ? (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-rose-600 px-1 text-[11px] font-semibold leading-5 text-white tabular-nums" aria-hidden>
            {unread > 99 ? '99+' : unread}
          </span>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[22rem] max-w-[calc(100vw-1rem)] p-0">
        <DropdownMenuLabel className="flex items-center justify-between gap-2 px-3 py-2.5 font-normal">
          <span className="text-sm font-semibold text-slate-900">{t('title')}</span>
          {unread ? (
            <button
              type="button"
              className="min-h-11 rounded px-1 text-xs font-medium text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              disabled={markAll.isPending}
              onClick={async (e) => {
                e.preventDefault();
                try {
                  await markAll.mutateAsync(undefined);
                } catch (err) {
                  toast.error(errorText(err));
                }
              }}
            >
              {t('markAllRead')}
            </button>
          ) : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="my-0" />
        <div className="max-h-[24rem] overflow-y-auto">
          {inbox.isLoading ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">{tc('loading')}</p>
          ) : inbox.error ? (
            <p className="px-3 py-6 text-center text-sm text-rose-700" role="alert">{t('loadFailed')}</p>
          ) : !items.length ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">{t('emptyAllShort')}</p>
          ) : (
            items.map((n) => (
              <DropdownMenuItem
                key={`${n.source}-${n.notificationId}`}
                className={cn('flex cursor-pointer flex-col items-start gap-1 rounded-none px-3 py-2.5', !n.readAt && 'bg-brand-50/50')}
                onSelect={() => openNotice(n, (id) => markRead.mutateAsync(id), (href) => router.push(href))}
              >
                <span className="flex w-full items-start gap-2">
                  {!n.readAt ? <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-600" aria-hidden /> : <span className="size-2 shrink-0" aria-hidden />}
                  <span className="min-w-0 flex-1">
                    <span className={cn('block text-sm text-slate-900', !n.readAt && 'font-semibold')}>
                      {n.title}
                      {!n.readAt ? <span className="sr-only"> {t('unreadSr')}</span> : null}
                    </span>
                    <span className="line-clamp-2 block text-xs text-muted-foreground">{n.body}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                      {n.urgent ? <UrgentTag /> : null}
                      {n.facilityName ? <span>{n.facilityName}</span> : null}
                      <span>{timeAgo(n.createdAt)}</span>
                    </span>
                  </span>
                </span>
              </DropdownMenuItem>
            ))
          )}
        </div>
        <DropdownMenuSeparator className="my-0" />
        <div className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
          <DropdownMenuItem asChild className="p-0 focus:bg-transparent">
            <Link href="/notifications" className="inline-flex min-h-11 items-center font-medium text-brand-700 hover:underline">{t('seeAll')}</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="p-0 focus:bg-transparent">
            <Link href="/notifications/preferences" className="inline-flex min-h-11 items-center text-xs text-muted-foreground hover:underline">{t('settings')}</Link>
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
