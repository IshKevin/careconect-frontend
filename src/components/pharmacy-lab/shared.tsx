'use client';

import { toast } from 'sonner';
import { errorText } from '@/components/dashboard/common';
import type { PharmacyOrderStatus, ResultFlag } from '@/types/pharmacy-lab';

// Small pieces shared by the section 10 (pharmacy and laboratory) pages.

export const FIELD = 'w-full rounded-lg border border-input bg-card px-3 py-2 text-sm';
export const words = (v: string | null | undefined) => (v ?? '').replace(/_/g, ' ');
export const when = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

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

/** Shows a validation message and returns undefined (so a ReasonAction form stays open). */
export const fail = (message: string): undefined => {
  toast.error(message);
  return undefined;
};

export const PATIENT_STATUS_TEXT: Record<PharmacyOrderStatus, string> = {
  sent: 'Sent to the pharmacy',
  accepted: 'Accepted, being prepared',
  dispensed: 'Ready',
  out_for_delivery: 'On its way',
  delivery_failed: 'Delivery did not reach you',
  collected: 'Collected',
  delivered: 'Delivered',
  returned: 'Returned to stock',
  rejected: 'Not filled',
  cancelled: 'Cancelled',
};

export const VERDICT_TEXT: Record<string, string> = {
  valid: 'Valid',
  tampered: 'Tampered or unsigned',
  cancelled: 'Cancelled by the prescriber',
  expired: 'Expired',
  already_dispensed: 'Already dispensed',
  prescriber_not_verified: 'Prescriber not verified',
  wrong_patient: 'Belongs to another patient',
};

const FLAG_STYLE: Record<ResultFlag, string> = {
  normal: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  low: 'bg-amber-50 text-amber-800 ring-amber-200',
  high: 'bg-amber-50 text-amber-800 ring-amber-200',
  abnormal: 'bg-orange-50 text-orange-800 ring-orange-200',
  critical: 'bg-rose-50 text-rose-800 ring-rose-300',
};

/** A result flag, always written out (never colour alone). */
export function FlagBadge({ flag }: { flag: ResultFlag | null | undefined }) {
  if (!flag) return null;
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ring-1 ${FLAG_STYLE[flag]}`}>{flag}</span>;
}
