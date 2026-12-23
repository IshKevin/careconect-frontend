'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ArrowLeft, MessageSquare, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useEmergencyNumber } from '@/hooks/useEmergency';
import { useCases, useClinicalMutation, useMyClinicians, useThread, useThreads } from '@/hooks/useClinical';
import { closeThread, replyToThread, startThread, type MessageSide } from '@/lib/api/clinical';
import { field, runWith, when } from './shared';
import { useFeatures } from '@/hooks/usePlatform';
import { PortalLink } from '@/components/ui/PortalLink';

// CL16 / PC06: secure messages between a patient and a clinician caring for them. Each conversation
// has one patient and one clinician. Email only says a message is waiting, never its content.

const home = (side: MessageSide) => (side === 'clinical' ? '/clinical/messages' : '/patient/messages');

export function MessagesInbox({ side, preset }: { side: MessageSide; preset?: { patientUserId?: string; caseId?: string } }) {
  const { data, isLoading, error } = useThreads(side);
  const { number } = useEmergencyNumber(side === 'patient');
  const [composing, setComposing] = useState(Boolean(preset?.patientUserId));
  // AD14: while messaging is switched off, conversations can be read but not written.
  const canWrite = useFeatures().isOn('patient_messaging');
  return (
    <div className="space-y-6">
      <PageHeader
        title="Messages"
        description={side === 'patient' ? `Write to the doctors and nurses who care for you. For an emergency, call ${number}.` : 'Conversations with your patients.'}
        actions={!composing && canWrite ? <Button size="sm" onClick={() => setComposing(true)}><Plus className="size-4" /> New message</Button> : null}
      />
      {!canWrite ? <Notice tone="warning">Sending messages is paused at the moment. You can still read your conversations.</Notice> : null}
      {composing && canWrite ? <NewThread side={side} preset={preset} onCancel={() => setComposing(false)} /> : null}
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      <Section title="Conversations" flush>
        {isLoading ? (
          <div className="p-5"><Loading rows={3} /></div>
        ) : !data?.length ? (
          <Empty icon={MessageSquare}>No conversations yet.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {data.map((t) => (
              <li key={t.threadId}>
                <Link href={`${home(side)}/${t.threadId}`} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-slate-50">
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate ${t.unread ? 'font-semibold text-slate-900' : 'font-medium text-slate-800'}`}>{t.subject}</span>
                    <span className="text-xs text-muted-foreground">{t.with ?? '—'} · {when(t.lastMessageAt)}</span>
                  </span>
                  {t.closed ? <StatusBadge value="closed" /> : null}
                  {t.unread ? <span className="rounded-full bg-brand-600 px-2 py-0.5 text-xs font-semibold text-white">{t.unread} new</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

function NewThread({ side, preset, onCancel }: { side: MessageSide; preset?: { patientUserId?: string; caseId?: string }; onCancel: () => void }) {
  const router = useRouter();
  const [to, setTo] = useState(preset?.patientUserId ?? '');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const clinicians = useMyClinicians();
  // Clinicians write to patients whose cases they hold.
  const cases = useCases('mine', false, side === 'clinical');
  const patients = side === 'clinical'
    ? [...new Map((cases.data ?? []).filter((c) => c.patientUserId).map((c) => [c.patientUserId!, c.patient.name ?? 'Patient'])).entries()]
    : [];
  const start = useClinicalMutation(() =>
    startThread(side, {
      subject: subject.trim(),
      body: body.trim(),
      ...(side === 'patient' ? { clinicianUserId: to } : { patientUserId: to, caseId: preset?.caseId }),
    }),
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!to) return toast.error(side === 'patient' ? 'Choose who to write to' : 'Choose a patient');
    if (!subject.trim() || !body.trim()) return toast.error('Write a subject and a message');
    await runWith(start.mutateAsync(undefined), 'Message sent', (t) => router.push(`${home(side)}/${t.threadId}`));
  };

  const presetMissing = side === 'clinical' && preset?.patientUserId && !patients.some(([id]) => id === preset.patientUserId);
  return (
    <Section title="New message">
      <form onSubmit={submit} className="space-y-3 text-sm">
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">To</span>
          {side === 'patient' ? (
            <select className={field} value={to} onChange={(e) => setTo(e.target.value)}>
              <option value="">{clinicians.isLoading ? 'Loading…' : clinicians.data?.length ? 'Choose…' : 'Nobody yet: book an appointment first'}</option>
              {(clinicians.data ?? []).map((c) => <option key={c.userId} value={c.userId}>{c.name ?? 'Clinician'} ({c.profession})</option>)}
            </select>
          ) : (
            <select className={field} value={to} onChange={(e) => setTo(e.target.value)}>
              <option value="">{cases.isLoading ? 'Loading…' : 'Choose a patient…'}</option>
              {presetMissing ? <option value={preset!.patientUserId}>The patient on this case</option> : null}
              {patients.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          )}
        </label>
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">Subject</span>
          <input className={field} value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={200} />
        </label>
        <label className="block space-y-1">
          <span className="font-medium text-slate-700">Message</span>
          <textarea className={`${field} min-h-24`} value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} />
        </label>
        <div className="flex gap-2">
          <Button type="submit" size="sm" disabled={start.isPending}>Send</Button>
          <Button type="button" size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
        </div>
      </form>
    </Section>
  );
}

export function ThreadView({ side, threadId }: { side: MessageSide; threadId: string }) {
  const { data: t, isLoading, error } = useThread(side, threadId);
  const { number } = useEmergencyNumber(side === 'patient');
  const [body, setBody] = useState('');
  const send = useClinicalMutation((text: string) => replyToThread(side, threadId, text));
  const close = useClinicalMutation(() => closeThread(threadId));
  const canWrite = useFeatures().isOn('patient_messaging');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => end.current?.scrollIntoView({ block: 'end' }), [t?.messages.length]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    await runWith(send.mutateAsync(body.trim()), 'Sent', () => setBody(''));
  };

  return (
    <div className="space-y-6">
      <Link href={home(side)} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-slate-900">
        <ArrowLeft className="size-4" /> All messages
      </Link>
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      {isLoading || !t ? (
        isLoading ? <Loading rows={4} /> : null
      ) : (
        <>
          <PageHeader
            title={t.subject}
            description={side === 'patient' ? `With ${t.clinician.name ?? 'your clinician'}` : `With ${t.patient.name ?? 'the patient'}`}
            actions={
              <>
                {t.caseId && side === 'clinical' ? <Button asChild size="sm" variant="outline"><PortalLink href={`/clinical/cases/${t.caseId}`}>Open case</PortalLink></Button> : null}
                {side === 'clinical' && !t.closedAt ? (
                  <Button size="sm" variant="outline" disabled={close.isPending} onClick={() => runWith(close.mutateAsync(undefined), 'Conversation closed')}>Close conversation</Button>
                ) : null}
              </>
            }
          />
          <Section title="Conversation">
            <div className="max-h-[60vh] space-y-3 overflow-y-auto">
              {t.messages.map((m) => (
                <div key={m.messageId} className={`flex ${m.fromMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${m.fromMe ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-900'}`}>
                    <p className="whitespace-pre-wrap">{m.body}</p>
                    <p className={`mt-1 text-[11px] ${m.fromMe ? 'text-white/70' : 'text-muted-foreground'}`}>
                      {when(m.createdAt)}{m.fromMe ? (m.readAt ? ' · read' : ' · not read yet') : ''}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={end} />
            </div>
          </Section>
          {t.closedAt ? (
            <Notice tone="info">This conversation was closed {when(t.closedAt)}. {side === 'patient' ? 'Start a new message if you need to.' : ''}</Notice>
          ) : !canWrite ? (
            <Notice tone="warning">Sending messages is paused at the moment.{side === 'patient' ? ` For an emergency, call ${number}.` : ''}</Notice>
          ) : (
            <form onSubmit={submit} className="space-y-2">
              <textarea className={`${field} min-h-20`} value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} aria-label="Your reply" placeholder="Write a reply…" />
              <div className="flex items-center justify-between gap-2">
                {side === 'patient' ? <p className="text-xs text-muted-foreground">Messages are not watched all the time. For an emergency, call {number}.</p> : <span />}
                <Button type="submit" size="sm" disabled={send.isPending || !body.trim()}>Send</Button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
