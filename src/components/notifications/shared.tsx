'use client';

import { TriangleAlert } from 'lucide-react';
import type { InboxItem } from '@/types/notifications';
import { useT } from '@/i18n/I18nProvider';
import { translate } from '@/i18n/runtime';
import { formatDate } from '@/i18n/format';
import text from '@/i18n/messages/notifications';

type Key = keyof typeof text.en;

// Pieces shared by the bell, the notifications page and the preferences page (section 14).

/** Urgent is shown with an icon and a word, never by colour alone. */
export function UrgentTag() {
  const t = useT(text);
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-600/20">
      <TriangleAlert className="size-3" aria-hidden /> {t('urgent')}
    </span>
  );
}

export const timeAgo = (iso: string | null | undefined) => {
  if (!iso) return '';
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60_000);
  if (mins < 1) return translate(text, 'justNow');
  if (mins < 60) return translate(text, 'minutesAgo', { count: mins });
  const hours = Math.round(mins / 60);
  if (hours < 24) return translate(text, 'hoursAgo', { count: hours });
  return formatDate(d, 'medium');
};

/**
 * Where a notice's link goes. Links inside the app (relative, or a full address on this site) stay
 * in the app; other web addresses (such as a map) open in a new tab. Anything else is ignored.
 */
export const resolveLink = (link: string | null): { internal: string } | { external: string } | null => {
  if (!link) return null;
  if (link.startsWith('/') && !link.startsWith('//')) return { internal: link };
  try {
    const url = new URL(link);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (typeof window !== 'undefined' && url.origin === window.location.origin) return { internal: `${url.pathname}${url.search}${url.hash}` };
    return { external: url.toString() };
  } catch {
    return null;
  }
};

/** Marks the notice read (if it is not yet) and follows its link. */
export const openNotice = async (
  item: InboxItem,
  markRead: (id: string) => Promise<unknown>,
  push: (href: string) => void,
) => {
  if (!item.readAt) {
    try {
      await markRead(item.notificationId);
    } catch {
      // Following the link matters more than the read mark; the next refresh shows it again.
    }
  }
  const target = resolveLink(item.link);
  if (!target) return;
  if ('internal' in target) push(target.internal);
  else window.open(target.external, '_blank', 'noopener,noreferrer');
};

/** Channel → its name in the notifications dictionary (show with useT(text) or translate). */
export const CHANNEL_LABEL: Record<string, Key> = { email: 'channelEmail', sms: 'channelSms', push: 'channelPush' };
export const CHANNEL_SHORT: Record<string, Key> = { email: 'channelEmailShort', sms: 'channelSmsShort', push: 'channelPushShort' };

/** Known message categories in the person's language; others keep the label the server sent. */
export const CATEGORY_TEXT: Record<string, Key> = {
  security: 'catSecurity',
  emergency: 'catEmergency',
  appointments: 'catAppointments',
  reminders: 'catReminders',
  messages: 'catMessages',
  care: 'catCare',
  billing: 'catBilling',
  operations: 'catOperations',
  support: 'catSupport',
};
