'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { MailCheck, PhoneCall, Plus, Star, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import {
  useAddEmergencyContact,
  useEmergencyContacts,
  useRemoveEmergencyContact,
  useSendContactVerification,
  useUpdateEmergencyContact,
} from '@/hooks/usePatientHealth';
import type { EmergencyContact } from '@/types/patient-health';

// PA05: up to five contacts. Only contacts who confirmed by email are "verified"; only those can be
// used for alerts and are shown to your doctors.

const MAX = 5;
const blank = { name: '', phone: '+250', email: '', relationship: '' };
const STATUS_TEXT: Record<EmergencyContact['verificationStatus'], string> = {
  unverified: 'Not confirmed',
  pending: 'Waiting for them to confirm',
  verified: 'Confirmed',
  declined: 'Declined',
};

export default function EmergencyContactsPage() {
  const { data: contacts, isLoading, error } = useEmergencyContacts();
  const add = useAddEmergencyContact();
  const update = useUpdateEmergencyContact();
  const remove = useRemoveEmergencyContact();
  const verify = useSendContactVerification();
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [devLink, setDevLink] = useState<string | null>(null);

  const startEdit = (c: EmergencyContact) => {
    setEditing(c.contactId);
    setForm({ name: c.name, phone: c.phone, email: c.email ?? '', relationship: c.relationship ?? '' });
  };
  const reset = () => {
    setEditing(null);
    setForm(blank);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() || null, relationship: form.relationship.trim() || null };
    try {
      if (editing) {
        await update.mutateAsync({ contactId: editing, input });
        toast.success('Contact updated');
      } else {
        await add.mutateAsync(input);
        toast.success('Contact added');
      }
      reset();
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const run = async (fn: () => Promise<unknown>, message: string) => {
    try {
      await fn();
      toast.success(message);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const sendLink = (c: EmergencyContact) =>
    run(async () => {
      const res = await verify.mutateAsync(c.contactId);
      setDevLink(res.devLink ?? null);
    }, `Confirmation link sent to ${c.email}`);

  const full = (contacts?.length ?? 0) >= MAX;

  return (
    <div className="space-y-6">
      <PageHeader title="Emergency contacts" description="People we can contact if you need help. Each one confirms by email before they are used." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      {devLink ? (
        <Notice tone="info">
          Test environment: email is not sent here. <a className="font-medium underline" href={devLink}>Open the confirmation link</a> as the contact would.
        </Notice>
      ) : null}

      <Section title="Your contacts" description={`${contacts?.length ?? 0} of ${MAX}. Your doctors see only confirmed contacts.`}>
        {isLoading ? (
          <Loading rows={2} />
        ) : !contacts?.length ? (
          <Empty icon={PhoneCall}>No emergency contacts yet. Add someone you trust below.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {contacts.map((c) => (
              <li key={c.contactId} className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                    {c.name}
                    {c.isPrimary ? <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700"><Star className="size-3.5 fill-current" /> Primary</span> : null}
                  </p>
                  <p className="text-sm text-slate-600">{[c.relationship, c.phone, c.email].filter(Boolean).join(' · ')}</p>
                  <p className="mt-1 flex items-center gap-2 text-xs">
                    <StatusBadge value={c.verificationStatus === 'verified' ? 'verified' : c.verificationStatus === 'pending' ? 'pending' : c.verificationStatus === 'declined' ? 'rejected' : 'inactive'} />
                    <span className="text-muted-foreground">{STATUS_TEXT[c.verificationStatus]}</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {c.verificationStatus !== 'verified' ? (
                    <Button size="sm" variant="outline" disabled={!c.email || verify.isPending} title={c.email ? undefined : 'Add an email address first'} onClick={() => sendLink(c)}>
                      <MailCheck className="size-4" /> {c.verificationStatus === 'pending' ? 'Send again' : 'Ask to confirm'}
                    </Button>
                  ) : null}
                  {!c.isPrimary ? (
                    <Button size="sm" variant="ghost" onClick={() => run(() => update.mutateAsync({ contactId: c.contactId, input: { isPrimary: true } }), `${c.name} is now your primary contact`)}>
                      Make primary
                    </Button>
                  ) : null}
                  <Button size="sm" variant="ghost" onClick={() => startEdit(c)}>Edit</Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Remove ${c.name}`}
                    onClick={() => window.confirm(`Remove ${c.name}?`) && run(() => remove.mutateAsync(c.contactId), 'Contact removed')}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title={editing ? 'Edit contact' : 'Add a contact'} description="Changing the phone or email means the contact must confirm again.">
        {full && !editing ? (
          <Notice tone="info">You have {MAX} contacts. Remove one to add another.</Notice>
        ) : (
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-slate-700">Name</span>
              <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-slate-700">Relationship</span>
              <Input placeholder="Sister, friend, neighbour…" value={form.relationship} onChange={(e) => setForm({ ...form, relationship: e.target.value })} />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-slate-700">Phone</span>
              <Input required pattern="\+250\d{9}" title="+250 followed by 9 digits" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium text-slate-700">Email <span className="font-normal text-muted-foreground">(needed to confirm)</span></span>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" disabled={add.isPending || update.isPending}>
                <Plus className="size-4" /> {editing ? 'Save changes' : 'Add contact'}
              </Button>
              {editing ? <Button type="button" variant="ghost" onClick={reset}>Cancel</Button> : null}
            </div>
          </form>
        )}
      </Section>
    </div>
  );
}
