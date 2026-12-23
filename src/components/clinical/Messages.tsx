'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, MessageSquare, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useEmergencyNumber } from '@/hooks/useEmergency';
import { useCases, useClinicalMutation, useMyClinicians, useThread, useThreads } from '@/hooks/useClinical';
import { closeThread, replyToThread, startThread, type MessageSide } from '@/lib/api/clinical';
import { field, runWith, when } from './shared';
import { useFeatures } from '@/hooks/usePlatform';
import { PortalLink } from '@/components/ui/PortalLink';
import { useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import sharedText from '@/i18n/messages/clinicalShared';
import text from '@/i18n/messages/messages';

// CL16 / PC06: secure messages between a patient and a clinician caring for them. Each conversation
// has one patient and one clinician. Email only says a message is waiting, never its content.
// Message text is shown as people wrote it.

const home = (side: MessageSide) => (side === 'clinical' ? '/clinical/messages' : '/patient/messages');

export function MessagesInbox({ side, preset }: { side: MessageSide; preset?: { patientUserId?: string; caseId?: string } }) {
  const tm = useT(text);
  const { data, isLoading, error, refetch } = useThreads(side);
  const { number } = useEmergencyNumber(side === 'patient');
  const [composing, setComposing] = useState(Boolean(preset?.patientUserId));
  // AD14: while messaging is switched off, conversations can be read but not written.
  const canWrite = useFeatures().isOn('patient_messaging');
  const newButton = (
    <Button className="h-11" onClick={() => setComposing(true)}><Plus className="size-4" aria-hidden /> {tm('newMessage')}</Button>
  );
  return (
    <div className="space-y-6">
      <PageHeader
        title={tm('title')}
        description={side === 'patient' ? tm('patientDescription', { number }) : tm('clinicalDescription')}
        actions={!composing && canWrite ? newButton : null}
      />
      {!canWrite ? <Notice tone="warning">{tm('paused')}</Notice> : null}
      {composing && canWrite ? <NewThread side={side} preset={preset} onCancel={() => setComposing(false)} /> : null}
      <Section title={tm('conversations')} flush>
        {isLoading ? (
          <div className="p-5"><Loading rows={3} /></div>
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !data?.length ? (
          <Empty icon={MessageSquare} action={!composing && canWrite ? newButton : undefined}>
            {side === 'patient' ? tm('emptyPatient') : tm('emptyClinical')}
          </Empty>
        ) : (
          <ul className="divide-y divide-border">
            {data.map((th) => (
              <li key={th.threadId}>
                <Link
                  href={`${home(side)}/${th.threadId}`}
                  className="flex min-h-11 items-center gap-3 px-5 py-3 text-sm hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate ${th.unread ? 'font-semibold text-slate-900' : 'font-medium text-slate-800'}`}>{th.subject}</span>
                    <span className="text-xs text-muted-foreground">{th.with ?? '—'} · {when(th.lastMessageAt)}</span>
                  </span>
                  {th.closed ? <StatusBadge value="closed" /> : null}
                  {th.unread ? <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs font-semibold text-white">{tm('unread', { count: th.unread })}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

type FormField = 'to' | 'subject' | 'body';

function NewThread({ side, preset, onCancel }: { side: MessageSide; preset?: { patientUserId?: string; caseId?: string }; onCancel: () => void }) {
  const tm = useT(text);
  const ts = useT(sharedText);
  const tc = useT(common);
  const router = useRouter();
  const [to, setTo] = useState(preset?.patientUserId ?? '');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState<Partial<Record<FormField, string>>>({});
  const clinicians = useMyClinicians();
  // Clinicians write to patients whose cases they hold.
  const cases = useCases('mine', false, side === 'clinical');
  const patients = side === 'clinical'
    ? [...new Map((cases.data ?? []).filter((c) => c.patientUserId).map((c) => [c.patientUserId!, c.patient.name ?? tm('patientFallback')])).entries()]
    : [];
  const start = useClinicalMutation(() =>
    startThread(side, {
      subject: subject.trim(),
      body: body.trim(),
      ...(side === 'patient' ? { clinicianUserId: to } : { patientUserId: to, caseId: preset?.caseId }),
    }),
  );
  const professionText = (p: string) => (p === 'doctor' ? ts('profession_doctor') : p === 'nurse' ? ts('profession_nurse') : p);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Partial<Record<FormField, string>> = {};
    if (!to) next.to = side === 'patient' ? tm('errChooseRecipient') : tm('errChoosePatient');
    if (!subject.trim()) next.subject = tm('errSubject');
    if (!body.trim()) next.body = tm('errBody');
    setErrors(next);
    if (Object.keys(next).length) return;
    await runWith(start.mutateAsync(undefined), tm('sent'), (th) => router.push(`${home(side)}/${th.threadId}`));
  };

  const fieldProps = (name: FormField) => ({
    id: `new-${name}`,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] ? `new-${name}-error` : undefined,
  });
  const errorLine = (name: FormField) =>
    errors[name] ? <p id={`new-${name}-error`} role="alert" className="text-xs font-medium text-rose-700">{errors[name]}</p> : null;
  const clear = (name: FormField) => errors[name] && setErrors((e) => ({ ...e, [name]: undefined }));

  const presetMissing = side === 'clinical' && preset?.patientUserId && !patients.some(([id]) => id === preset.patientUserId);
  return (
    <Section title={tm('newMessage')}>
      <form onSubmit={submit} className="space-y-3 text-sm" noValidate>
        <div className="space-y-1">
          <label htmlFor="new-to" className="block font-medium text-slate-700">{tm('to')}</label>
          {side === 'patient' ? (
            <select className={field} value={to} onChange={(e) => { setTo(e.target.value); clear('to'); }} {...fieldProps('to')}>
              <option value="">{clinicians.isLoading ? tc('loading') : clinicians.data?.length ? tm('choose') : tm('nobodyYet')}</option>
              {(clinicians.data ?? []).map((c) => <option key={c.userId} value={c.userId}>{c.name ?? tm('clinicianFallback')} ({professionText(c.profession)})</option>)}
            </select>
          ) : (
            <select className={field} value={to} onChange={(e) => { setTo(e.target.value); clear('to'); }} {...fieldProps('to')}>
              <option value="">{cases.isLoading ? tc('loading') : tm('choosePatient')}</option>
              {presetMissing ? <option value={preset!.patientUserId}>{tm('patientOnCase')}</option> : null}
              {patients.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          )}
          {errorLine('to')}
        </div>
        <div className="space-y-1">
          <label htmlFor="new-subject" className="block font-medium text-slate-700">{tm('subject')}</label>
          <input className={field} value={subject} onChange={(e) => { setSubject(e.target.value); clear('subject'); }} maxLength={200} {...fieldProps('subject')} />
          {errorLine('subject')}
        </div>
        <div className="space-y-1">
          <label htmlFor="new-body" className="block font-medium text-slate-700">{tm('message')}</label>
          <textarea className={`${field} min-h-24`} value={body} onChange={(e) => { setBody(e.target.value); clear('body'); }} maxLength={4000} {...fieldProps('body')} />
          {errorLine('body')}
        </div>
        <div className="flex gap-2">
          <Button type="submit" className="h-11" disabled={start.isPending}>{start.isPending ? tm('sending') : tc('submit')}</Button>
          <Button type="button" className="h-11" variant="ghost" onClick={onCancel}>{tc('cancel')}</Button>
        </div>
      </form>
    </Section>
  );
}

export function ThreadView({ side, threadId }: { side: MessageSide; threadId: string }) {
  const tm = useT(text);
  const tc = useT(common);
  const { data: t, isLoading, error, refetch } = useThread(side, threadId);
  const { number } = useEmergencyNumber(side === 'patient');
  const [body, setBody] = useState('');
  const send = useClinicalMutation((value: string) => replyToThread(side, threadId, value));
  const close = useClinicalMutation(() => closeThread(threadId));
  const canWrite = useFeatures().isOn('patient_messaging');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => end.current?.scrollIntoView({ block: 'end' }), [t?.messages.length]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    await runWith(send.mutateAsync(body.trim()), tm('replySent'), () => setBody(''));
  };

  return (
    <div className="space-y-6">
      <Link
        href={home(side)}
        className="inline-flex min-h-11 items-center gap-1 rounded-lg text-sm text-muted-foreground hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden /> {tm('allMessages')}
      </Link>
      {isLoading ? (
        <Loading rows={4} />
      ) : !t ? (
        <Section title={tm('conversation')}>
          {error ? <ErrorState error={error} onRetry={() => refetch()} /> : <Empty icon={MessageSquare}>{tm('notFound')}</Empty>}
        </Section>
      ) : (
        <>
          {error ? <Notice tone="warning">{errorText(error)}</Notice> : null}
          <PageHeader
            title={t.subject}
            description={side === 'patient' ? tm('withName', { name: t.clinician.name ?? tm('yourClinician') }) : tm('withName', { name: t.patient.name ?? tm('thePatient') })}
            actions={
              <>
                {t.caseId && side === 'clinical' ? <Button asChild variant="outline" className="h-11"><PortalLink href={`/clinical/cases/${t.caseId}`}>{tm('openCase')}</PortalLink></Button> : null}
                {side === 'clinical' && !t.closedAt ? (
                  <Button variant="outline" className="h-11" disabled={close.isPending} onClick={() => runWith(close.mutateAsync(undefined), tm('conversationClosed'))}>{tm('closeConversation')}</Button>
                ) : null}
              </>
            }
          />
          <Section title={tm('conversation')}>
            <div className="max-h-[60vh] space-y-3 overflow-y-auto" role="log" aria-live="polite">
              {t.messages.map((m) => (
                <div key={m.messageId} className={`flex ${m.fromMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${m.fromMe ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-900'}`}>
                    <p className="whitespace-pre-wrap">{m.body}</p>
                    <p className={`mt-1 text-[11px] ${m.fromMe ? 'text-white/80' : 'text-muted-foreground'}`}>
                      {m.fromMe ? (m.readAt ? tm('sentRead', { time: when(m.createdAt) }) : tm('sentNotRead', { time: when(m.createdAt) })) : when(m.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={end} />
            </div>
          </Section>
          {t.closedAt ? (
            <Notice tone="info">{tm('closedOn', { date: when(t.closedAt) })}{side === 'patient' ? <> {tm('startNew')}</> : null}</Notice>
          ) : !canWrite ? (
            <Notice tone="warning">{tm('pausedShort')}{side === 'patient' ? <> {tm('emergencyLine', { number })}</> : null}</Notice>
          ) : (
            <form onSubmit={submit} className="space-y-2">
              <label htmlFor="reply" className="sr-only">{tm('yourReply')}</label>
              <textarea id="reply" className={`${field} min-h-20`} value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} placeholder={tm('replyPlaceholder')} />
              <div className="flex items-center justify-between gap-2">
                {side === 'patient' ? <p className="text-xs text-muted-foreground">{tm('notWatched', { number })}</p> : <span />}
                <Button type="submit" className="h-11" disabled={send.isPending || !body.trim()}>{send.isPending ? tm('sending') : tc('submit')}</Button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
