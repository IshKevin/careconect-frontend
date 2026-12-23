'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { MailCheck, PhoneCall, Plus, Star, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Empty, ErrorState, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import {
  useAddEmergencyContact,
  useEmergencyContacts,
  useRemoveEmergencyContact,
  useSendContactVerification,
  useUpdateEmergencyContact,
} from '@/hooks/usePatientHealth';
import type { EmergencyContact } from '@/types/patient-health';
import { useT } from '@/i18n/I18nProvider';
import text from '@/i18n/messages/emergencyContacts';
import common from '@/i18n/messages/common';

// PA05: up to five contacts. Only contacts who confirmed by email are "verified"; only those can be
// used for alerts and are shown to your doctors.

const MAX = 5;
const blank = { name: '', phone: '+250', email: '', relationship: '' };
const STATUS_KEY: Record<EmergencyContact['verificationStatus'], keyof typeof text.en> = {
  unverified: 'statusUnverified',
  pending: 'statusPending',
  verified: 'statusVerified',
  declined: 'statusDeclined',
};
type FieldErrors = Partial<Record<'name' | 'phone' | 'email', string>>;
const PHONE = /^\+250\d{9}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmergencyContactsPage() {
  const t = useT(text);
  const tc = useT(common);
  const { data: contacts, isLoading, error, refetch } = useEmergencyContacts();
  const add = useAddEmergencyContact();
  const update = useUpdateEmergencyContact();
  const remove = useRemoveEmergencyContact();
  const verify = useSendContactVerification();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [devLink, setDevLink] = useState<string | null>(null);

  const startEdit = (c: EmergencyContact) => {
    setEditing(c.contactId);
    setErrors({});
    setForm({ name: c.name, phone: c.phone, email: c.email ?? '', relationship: c.relationship ?? '' });
  };
  const reset = () => {
    setEditing(null);
    setErrors({});
    setForm(blank);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() || null, relationship: form.relationship.trim() || null };
    const found: FieldErrors = {};
    if (!input.name) found.name = t('nameRequired');
    if (!PHONE.test(input.phone)) found.phone = t('phoneInvalid');
    if (input.email && !EMAIL.test(input.email)) found.email = t('emailInvalid');
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      if (editing) {
        await update.mutateAsync({ contactId: editing, input });
        toast.success(t('contactUpdated'));
      } else {
        await add.mutateAsync(input);
        toast.success(t('contactAdded'));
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
    }, t('linkSent', { email: c.email }));

  const full = (contacts?.length ?? 0) >= MAX;
  const field = (name: keyof FieldErrors) => ({
    id: `contact-${name}`,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
  });
  const fieldError = (name: keyof FieldErrors) =>
    errors[name] ? <span id={`contact-${name}-error`} className="text-xs text-rose-700">{errors[name]}</span> : null;

  return (
    <div className="space-y-6">
      <PageHeader title={t('title')} description={t('description')} />
      {devLink ? (
        <Notice tone="info">
          {t('devLinkNotice')} <a className="font-medium underline" href={devLink}>{t('devLinkOpen')}</a>
        </Notice>
      ) : null}

      <Section title={t('yourContacts')} description={t('countHint', { count: contacts?.length ?? 0, max: MAX })}>
        {isLoading ? (
          <Loading rows={2} />
        ) : error && !contacts ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !contacts?.length ? (
          <Empty icon={PhoneCall}>{t('empty')}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {contacts.map((c) => (
              <li key={c.contactId} className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-medium text-slate-900">
                    {c.name}
                    {c.isPrimary ? <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700"><Star className="size-3.5 fill-current" aria-hidden /> {t('primary')}</span> : null}
                  </p>
                  <p className="text-sm text-slate-600">{[c.relationship, c.phone, c.email].filter(Boolean).join(' · ')}</p>
                  <p className="mt-1 flex items-center gap-2 text-xs">
                    <StatusBadge
                      value={c.verificationStatus === 'verified' ? 'verified' : c.verificationStatus === 'pending' ? 'pending' : c.verificationStatus === 'declined' ? 'rejected' : 'inactive'}
                      label={t(STATUS_KEY[c.verificationStatus])}
                    />
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {c.verificationStatus !== 'verified' ? (
                    <Button className="h-11" variant="outline" disabled={!c.email || verify.isPending} title={c.email ? undefined : t('addEmailFirst')} onClick={() => sendLink(c)}>
                      <MailCheck className="size-4" aria-hidden /> {c.verificationStatus === 'pending' ? t('sendAgain') : t('askToConfirm')}
                    </Button>
                  ) : null}
                  {!c.isPrimary ? (
                    <Button className="h-11" variant="ghost" onClick={() => run(() => update.mutateAsync({ contactId: c.contactId, input: { isPrimary: true } }), t('nowPrimary', { name: c.name }))}>
                      {t('makePrimary')}
                    </Button>
                  ) : null}
                  <Button className="h-11" variant="ghost" onClick={() => startEdit(c)}>{tc('edit')}</Button>
                  <Button
                    className="size-11"
                    variant="ghost"
                    aria-label={t('removeName', { name: c.name })}
                    title={t('removeName', { name: c.name })}
                    onClick={() => window.confirm(t('confirmRemove', { name: c.name })) && run(() => remove.mutateAsync(c.contactId), t('contactRemoved'))}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title={editing ? t('editContact') : t('addContact')} description={t('formHint')}>
        {full && !editing ? (
          <Notice tone="info">{t('fullNotice', { max: MAX })}</Notice>
        ) : (
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
            <div className="grid gap-1.5 text-sm">
              <label htmlFor="contact-name" className="font-medium text-slate-700">{t('name')}</label>
              <Input className="h-11" required autoComplete="name" {...field('name')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              {fieldError('name')}
            </div>
            <div className="grid gap-1.5 text-sm">
              <label htmlFor="contact-relationship" className="font-medium text-slate-700">{t('relationship')}</label>
              <Input id="contact-relationship" className="h-11" placeholder={t('relationshipPlaceholder')} value={form.relationship} onChange={(e) => setForm({ ...form, relationship: e.target.value })} />
            </div>
            <div className="grid gap-1.5 text-sm">
              <label htmlFor="contact-phone" className="font-medium text-slate-700">{t('phone')}</label>
              <Input
                className="h-11"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                {...field('phone')}
                aria-describedby={errors.phone ? 'contact-phone-error' : 'contact-phone-hint'}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              {errors.phone ? fieldError('phone') : <span id="contact-phone-hint" className="text-xs text-muted-foreground">{t('phoneHint')}</span>}
            </div>
            <div className="grid gap-1.5 text-sm">
              <label htmlFor="contact-email" className="font-medium text-slate-700">
                {t('email')} <span className="font-normal text-muted-foreground">{t('emailNeeded')}</span>
              </label>
              <Input className="h-11" type="email" autoComplete="email" {...field('email')} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              {fieldError('email')}
            </div>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button type="submit" size="lg" disabled={add.isPending || update.isPending}>
                <Plus className="size-4" aria-hidden /> {editing ? t('saveChanges') : t('addContactButton')}
              </Button>
              {editing ? <Button type="button" size="lg" variant="ghost" onClick={reset}>{tc('cancel')}</Button> : null}
            </div>
          </form>
        )}
      </Section>
    </div>
  );
}
