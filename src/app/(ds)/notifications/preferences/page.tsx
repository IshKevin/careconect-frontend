'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { Lock, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/switch';
import { DataTable, Loading, Notice, PageHeader, Section, errorText } from '@/components/dashboard/common';
import PhoneConfirmation from '@/components/notifications/PhoneConfirmation';
import { CHANNEL_LABEL } from '@/components/notifications/shared';
import { useNotificationPreferences, useSetPreference } from '@/hooks/useNotifications';
import { NOTIFICATION_CHANNELS, type NotificationChannel } from '@/types/notifications';

// NT04: which messages reach the person by email, text message and phone alert. In-app notices
// (the bell) are always kept. Open to every role.

export default function NotificationPreferencesPage() {
  const { data, isLoading, error } = useNotificationPreferences();
  const save = useSetPreference();

  const change = async (category: string, channel: NotificationChannel, enabled: boolean) => {
    try {
      await save.mutateAsync({ category, channel, enabled });
      toast.success('Saved');
    } catch (err) {
      toast.error(errorText(err, 'Your choice was not saved.'));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notification settings"
        description="Choose how we reach you. You always see every notification here in the app."
        actions={<Button variant="outline" asChild><Link href="/notifications">Notifications</Link></Button>}
      />
      {isLoading ? (
        <Loading rows={5} />
      ) : error || !data ? (
        <Notice tone="error">{errorText(error, 'Your settings could not be loaded.')}</Notice>
      ) : (
        <>
          <Section flush title="How we reach you" description="Switch each kind of message on or off for each way we can reach you.">
            <div className="border-b border-border px-5 py-3">
              <p className="flex items-center gap-2 text-sm text-slate-700">
                <Lock className="size-4 shrink-0 text-slate-500" aria-hidden />
                Security and emergency messages are always sent, so they cannot be switched off.
              </p>
            </div>
            <DataTable>
              <thead>
                <tr>
                  <th>Message</th>
                  {NOTIFICATION_CHANNELS.map((ch) => (
                    <th key={ch} className="text-center normal-case">
                      <span className="block uppercase">{CHANNEL_LABEL[ch]}</span>
                      {!data.channels[ch].available ? (
                        <span className="mt-1 flex items-start justify-center gap-1 text-[11px] font-normal normal-case tracking-normal text-amber-800">
                          <TriangleAlert className="mt-0.5 size-3 shrink-0" aria-hidden />
                          <span>
                            Not available: {data.channels[ch].reason ?? 'not set up'}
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
                      {c.label}
                      {c.mandatory ? (
                        <span className="mt-0.5 flex items-center gap-1 text-xs font-normal text-muted-foreground">
                          <Lock className="size-3" aria-hidden /> Always sent
                        </span>
                      ) : null}
                    </td>
                    {NOTIFICATION_CHANNELS.map((ch) => (
                      <td key={ch} className="text-center">
                        <Switch
                          checked={c.mandatory ? true : c.channels[ch]}
                          disabled={c.mandatory || save.isPending}
                          onCheckedChange={(v) => change(c.category, ch, v)}
                          aria-label={`${c.label}: ${CHANNEL_LABEL[ch]}${c.mandatory ? ' (always on)' : ''}`}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </DataTable>
            <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
              Where a way of reaching you is not available yet, your choice is kept and used once it is.
            </p>
          </Section>
          <PhoneConfirmation sms={data.channels.sms} />
        </>
      )}
    </div>
  );
}
