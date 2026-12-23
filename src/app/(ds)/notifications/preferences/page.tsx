'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { Lock, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/switch';
import { DataTable, ErrorState, Loading, PageHeader, Section, errorText } from '@/components/dashboard/common';
import PhoneConfirmation from '@/components/notifications/PhoneConfirmation';
import { CATEGORY_TEXT, CHANNEL_LABEL } from '@/components/notifications/shared';
import { useNotificationPreferences, useSetPreference } from '@/hooks/useNotifications';
import { NOTIFICATION_CHANNELS, type NotificationChannel } from '@/types/notifications';
import { useI18n, useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/notifications';
import common from '@/i18n/messages/common';

// NT04: which messages reach the person by email, text message and phone alert. In-app notices
// (the bell) are always kept. Open to every role.

export default function NotificationPreferencesPage() {
  const t = useT(text);
  const tc = useT(common);
  const { lang } = useI18n();
  const { data, isLoading, error, refetch } = useNotificationPreferences();
  // English keeps the label the server wrote; other languages use the translated name of known categories.
  const categoryLabel = (c: { category: string; label: string }) =>
    lang !== 'en' && CATEGORY_TEXT[c.category] ? t(CATEGORY_TEXT[c.category]) : c.label;
  const save = useSetPreference();

  const change = async (category: string, channel: NotificationChannel, enabled: boolean) => {
    try {
      await save.mutateAsync({ category, channel, enabled });
      toast.success(tc('saved'));
    } catch (err) {
      toast.error(errorText(err, t('choiceNotSaved')));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('settingsTitle')}
        description={t('settingsDescription')}
        actions={<Button variant="outline" className="h-11" asChild><Link href="/notifications">{t('title')}</Link></Button>}
      />
      {isLoading ? (
        <Loading rows={5} />
      ) : error || !data ? (
        <ErrorState error={error} message={errorText(error, t('settingsLoadFailed'))} onRetry={() => refetch()} />
      ) : (
        <>
          <Section flush title={t('howWeReachYou')} description={t('howWeReachYouHint')}>
            <div className="border-b border-border px-5 py-3">
              <p className="flex items-center gap-2 text-sm text-slate-700">
                <Lock className="size-4 shrink-0 text-slate-500" aria-hidden />
                {t('alwaysSentNote')}
              </p>
            </div>
            <DataTable>
              <thead>
                <tr>
                  <th>{t('colMessage')}</th>
                  {NOTIFICATION_CHANNELS.map((ch) => (
                    <th key={ch} className="text-center normal-case">
                      <span className="block uppercase">{CHANNEL_LABEL[ch] ? t(CHANNEL_LABEL[ch]) : ch}</span>
                      {!data.channels[ch].available ? (
                        <span className="mt-1 flex items-start justify-center gap-1 text-[11px] font-normal normal-case tracking-normal text-amber-800">
                          <TriangleAlert className="mt-0.5 size-3 shrink-0" aria-hidden />
                          <span>
                            {t('notAvailable', { reason: data.channels[ch].reason ?? t('notSetUp') })}
                          </span>
                        </span>
                      ) : null}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.categories.map((c) => (
                  <tr key={c.category}>
                    <td className="font-medium text-slate-900">
                      {categoryLabel(c)}
                      {c.mandatory ? (
                        <span className="mt-0.5 flex items-center gap-1 text-xs font-normal text-muted-foreground">
                          <Lock className="size-3" aria-hidden /> {t('alwaysSent')}
                        </span>
                      ) : null}
                    </td>
                    {NOTIFICATION_CHANNELS.map((ch) => (
                      <td key={ch} className="text-center">
                        <Switch
                          checked={c.mandatory ? true : c.channels[ch]}
                          disabled={c.mandatory || save.isPending}
                          onCheckedChange={(v) => change(c.category, ch, v)}
                          aria-label={t(c.mandatory ? 'switchLabelAlwaysOn' : 'switchLabel', { category: categoryLabel(c), channel: CHANNEL_LABEL[ch] ? t(CHANNEL_LABEL[ch]) : ch })}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </DataTable>
            <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
              {t('keptForLater')}
            </p>
          </Section>
          <PhoneConfirmation sms={data.channels.sms} />
        </>
      )}
    </div>
  );
}
