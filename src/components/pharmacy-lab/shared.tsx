'use client';

import { formatDateTime } from '@/i18n/format';
import { toast } from 'sonner';
import { errorText } from '@/components/dashboard/common';
import type { PharmacyOrderStatus, ResultFlag } from '@/types/pharmacy-lab';
import { useT } from '@/i18n/I18nProvider';
import { translate } from '@/i18n/runtime';
import orderText from '@/i18n/messages/pharmacyOrders';
import labText from '@/i18n/messages/labResults';

// Small pieces shared by the section 10 (pharmacy and laboratory) pages.

export const FIELD = 'min-h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
export const words = (v: string | null | undefined) => (v ?? '').replace(/_/g, ' ');
export const when = (iso: string | null | undefined) => formatDateTime(iso);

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

/** English wording, kept as the fallback; show text with patientStatusText() / verdictText(). */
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

type OrderKey = keyof typeof orderText.en;

/** Where a pharmacy order is, in words a patient understands, in the person's language. */
export const patientStatusText = (status: string) => {
  const key = `status_${status}`;
  if (key in orderText.en) return translate(orderText, key as OrderKey);
  return PATIENT_STATUS_TEXT[status as PharmacyOrderStatus] ?? words(status);
};

/** The result of checking a prescription code, in the person's language. */
export const verdictText = (verdict: string) => {
  const key = `verdict_${verdict}`;
  if (key in orderText.en) return translate(orderText, key as OrderKey);
  return VERDICT_TEXT[verdict] ?? words(verdict);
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
  const t = useT(labText);
  if (!flag) return null;
  const key = `flag_${flag}` as const;
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${FLAG_STYLE[flag] ?? FLAG_STYLE.normal}`}>
      {key in labText.en ? t(key) : words(flag)}
    </span>
  );
}
