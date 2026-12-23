'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LifeBuoy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { DataTable, Empty, ErrorState, Loading, Notice, PageHeader, Section, StatusBadge } from '@/components/dashboard/common';
import { FIELD, TICKET_CATEGORY_TEXT as CATEGORY_TEXT, run, when, words } from '@/components/platform/shared';
import { useAppConfig } from '@/hooks/useAppConfig';
import { useFeatures, useMyTickets, usePlatformMutation } from '@/hooks/usePlatform';
import * as PA from '@/lib/api/platform';
import { TICKET_CATEGORIES } from '@/types/platform';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/support';
import common from '@/i18n/messages/common';

// AD10: anyone signed in asks the IsanoMed team for help and follows the answer here.

type Key = keyof typeof text.en;

const STATUS_TEXT: Record<string, Key> = {
  open: 'statusOpen',
  in_progress: 'statusInProgress',
  waiting_on_requester: 'statusWaiting',
  resolved: 'statusResolved',
  closed: 'statusClosed',
};

export default function SupportPage() {
  const t = useT(text);
  const tickets = useMyTickets();
  const { isOn } = useFeatures();
  const { supportEmail } = useAppConfig();
  const [writing, setWriting] = useState(false);
  const canOpen = isOn('support_tickets');
  const category = (c: string) => (CATEGORY_TEXT[c] ? t(CATEGORY_TEXT[c]) : words(c));
  const [before, after] = t('paused').split('{email}');

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
        actions={canOpen && !writing ? <Button className="h-11" onClick={() => setWriting(true)}>{t('newRequest')}</Button> : undefined}
      />
      {!canOpen ? (
        <Notice>
          {before}
          <a className="underline" href={`mailto:${supportEmail}`}>{supportEmail}</a>
          {after}
        </Notice>
      ) : null}
      {writing && canOpen ? <NewRequest onDone={() => setWriting(false)} /> : null}
      <Section flush title={t('myRequests')}>
        {tickets.isLoading ? (
          <div className="p-5"><Loading /></div>
        ) : tickets.error ? (
          <ErrorState error={tickets.error} onRetry={() => tickets.refetch()} />
        ) : !tickets.data?.length ? (
          <Empty
            icon={LifeBuoy}
            action={canOpen && !writing ? <Button variant="outline" className="h-11" onClick={() => setWriting(true)}>{t('newRequest')}</Button> : undefined}
          >
            {t('empty')}
          </Empty>
        ) : (
          <DataTable>
            <thead>
              <tr>
                <th><span className="sr-only">{t('colNumber')}</span>#</th>
                <th>{t('colSubject')}</th>
                <th>{t('colStatus')}</th>
                <th>{t('colUpdated')}</th>
                <th><span className="sr-only">{t('open')}</span></th>
              </tr>
            </thead>
            <tbody>
              {tickets.data.map((ticket) => (
                <tr key={ticket.ticketId}>
                  <td className="tabular-nums">{ticket.number}</td>
                  <td className="font-medium text-slate-900">
                    {ticket.subject}
                    <div className="text-xs text-muted-foreground">{category(ticket.category)}</div>
                  </td>
                  <td>
                    <StatusBadge value={ticket.status} />
                    {STATUS_TEXT[ticket.status] ? <span className="ml-2 text-xs text-muted-foreground">{t(STATUS_TEXT[ticket.status])}</span> : null}
                  </td>
                  <td className="whitespace-nowrap text-xs">{when(ticket.updatedAt)}</td>
                  <td className="text-right">
                    <Button asChild size="sm" variant="outline" className="h-11">
                      <Link href={`/support/${ticket.ticketId}`} aria-label={t('openRequest', { number: ticket.number })}>{t('open')}</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>
        )}
      </Section>
    </div>
  );
}

function NewRequest({ onDone }: { onDone: () => void }) {
  const t = useT(text);
  const tc = useT(common);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('account');
  const [errors, setErrors] = useState<{ subject?: string; description?: string }>({});
  const open = usePlatformMutation((b: { subject: string; description: string; category: string }) => PA.openTicket(b));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (subject.trim().length < 3) next.subject = t('subjectTooShort');
    if (description.trim().length < 10) next.description = t('descriptionTooShort');
    setErrors(next);
    if (next.subject || next.description) return;
    const r = await run(open.mutateAsync({ subject: subject.trim(), description: description.trim(), category }), t('sent'));
    if (r) onDone();
  };

  return (
    <Section title={t('newRequest')} description={t('newRequestHint')}>
      <form onSubmit={submit} noValidate className="space-y-3 text-sm">
        <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
          <div className="space-y-1">
            <label htmlFor="ticket-subject" className="block font-medium text-slate-700">{t('subject')}</label>
            <Input
              id="ticket-subject"
              className="h-11"
              value={subject}
              maxLength={200}
              onChange={(e) => setSubject(e.target.value)}
              aria-invalid={errors.subject ? true : undefined}
              aria-describedby={errors.subject ? 'ticket-subject-error' : undefined}
            />
            {errors.subject ? <p id="ticket-subject-error" role="alert" className="text-xs font-medium text-rose-700">{errors.subject}</p> : null}
          </div>
          <div className="space-y-1">
            <label htmlFor="ticket-category" className="block font-medium text-slate-700">{t('about')}</label>
            <select id="ticket-category" className={FIELD} value={category} onChange={(e) => setCategory(e.target.value)}>
              {TICKET_CATEGORIES.map((c) => (
                <option key={c} value={c}>{CATEGORY_TEXT[c] ? t(CATEGORY_TEXT[c]) : words(c)}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="space-y-1">
          <label htmlFor="ticket-description" className="block font-medium text-slate-700">{t('howCanWeHelp')}</label>
          <Textarea
            id="ticket-description"
            rows={5}
            maxLength={4000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={errors.description ? 'ticket-description-error' : undefined}
          />
          {errors.description ? <p id="ticket-description-error" role="alert" className="text-xs font-medium text-rose-700">{errors.description}</p> : null}
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" className="h-11" onClick={onDone}>{tc('cancel')}</Button>
          <Button type="submit" className="h-11" disabled={open.isPending}>{open.isPending ? t('sending') : tc('submit')}</Button>
        </div>
      </form>
    </Section>
  );
}
