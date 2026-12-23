'use client';

import { formatDateTime } from '@/i18n/format';
import { useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Notice, errorText } from '@/components/dashboard/common';
import { useT } from '@/i18n/I18nProvider';
import { translate } from '@/i18n/runtime';
import text from '@/i18n/messages/support';
import common from '@/i18n/messages/common';

// Small pieces shared by the section 11 pages.

export const FIELD = 'min-h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[invalid=true]:border-destructive';
export const words = (v: string | null | undefined) => (v ?? '').replace(/_/g, ' ');
export const when = (iso: string | null | undefined) => formatDateTime(iso);
export const show = (v: unknown) => (v === null || v === undefined || v === '' ? '—' : typeof v === 'boolean' ? translate(text, v ? 'on' : 'off') : Array.isArray(v) ? v.join(', ') : String(v));

/** Runs an action, shows a toast, and returns the result (undefined on failure, with the server's message shown). */
export const run = async <R,>(p: Promise<R>, done: string) => {
  try {
    const r = await p;
    toast.success(done);
    return r;
  } catch (error) {
    toast.error(errorText(error));
    return undefined;
  }
};

/**
 * Asks why a protected change is made and, when needed, the admin's own password. The action's
 * error (for example "Password is not correct") is shown inside the dialog, which stays open.
 */
export function ConfirmChange({
  open,
  onOpenChange,
  title,
  description,
  needsPassword,
  confirmLabel,
  onConfirm,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: ReactNode;
  needsPassword: boolean;
  confirmLabel?: string;
  onConfirm: (input: { reason: string; password?: string }) => Promise<unknown>;
  children?: ReactNode;
}) {
  const t = useT(text);
  const tc = useT(common);
  const [reason, setReason] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const close = (next: boolean) => {
    if (!next) {
      setReason('');
      setPassword('');
      setError(null);
    }
    onOpenChange(next);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 3) return setError(t('reasonMissing'));
    if (needsPassword && !password) return setError(t('passwordMissing'));
    setBusy(true);
    setError(null);
    try {
      await onConfirm({ reason: reason.trim(), password: needsPassword ? password : undefined });
      close(false);
    } catch (err) {
      setError(errorText(err, t('changeFailed')));
      setPassword('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="bg-card sm:rounded-2xl">
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description ? <DialogDescription>{description}</DialogDescription> : null}
          </DialogHeader>
          {children}
          <label className="block space-y-1 text-sm">
            <span className="font-medium text-slate-700">{t('reason')}</span>
            <Textarea rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t('reasonPlaceholder')} autoFocus />
          </label>
          {needsPassword ? (
            <label className="block space-y-1 text-sm">
              <span className="font-medium text-slate-700">{t('yourPassword')}</span>
              <Input className="h-11" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <span className="block text-xs text-muted-foreground">{t('passwordWhy')}</span>
            </label>
          ) : null}
          {error ? <Notice tone="error">{error}</Notice> : null}
          <DialogFooter>
            <Button type="button" variant="outline" className="h-11" onClick={() => close(false)} disabled={busy}>{tc('cancel')}</Button>
            <Button type="submit" className="h-11" disabled={busy}>{busy ? tc('saving') : confirmLabel ?? tc('confirm')}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** A small key–value list for record details. */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-xs font-medium text-muted-foreground">{k}</dt>
          <dd className="mt-0.5 break-words text-slate-900">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Support request categories (TICKET_CATEGORIES) → their words in the support dictionary. */
export const TICKET_CATEGORY_TEXT: Record<string, keyof typeof text.en> = {
  account: 'catAccount',
  appointment: 'catAppointment',
  payment: 'catPayment',
  pharmacy: 'catPharmacy',
  laboratory: 'catLaboratory',
  technical: 'catTechnical',
  facility: 'catFacility',
  other: 'catOther',
};
