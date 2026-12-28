import type { AppointmentBilling } from '@/contracts/generated/billing/billing.v1';

// What an appointment card says about the booking service fee (PAY-14..18). Pure, so it can be tested.

export type FeeTone = 'info' | 'warning' | 'success' | 'error';
/** Keys in src/i18n/messages/billing. */
export type FeeTextKey =
  | 'feeAwaiting'
  | 'feeAwaitingNoDeadline'
  | 'feePaid'
  | 'feeWaived'
  | 'feeReleased'
  | 'feeRefundOrNewDate'
  | 'feeCredited'
  | 'feeRefundRequested'
  | 'feeKept'
  | 'feeCancelled';

export interface FeeView {
  key: FeeTextKey | null;
  tone: FeeTone;
  /** A pay button is shown (awaiting payment with an invoice). */
  canPay: boolean;
  /** "Refund or a new date?" is asked. */
  askChoice: boolean;
  /** "Booking not final yet" is shown. */
  notFinal: boolean;
}

export const feeView = (billing: AppointmentBilling | null | undefined): FeeView => {
  const none: FeeView = { key: null, tone: 'info', canPay: false, askChoice: false, notFinal: false };
  if (!billing?.bookingFee) return none;
  const fee = billing.bookingFee;
  const notFinal = billing.bookingFinal === false;
  switch (fee.status) {
    case 'awaiting_payment':
      return { key: fee.deadline ? 'feeAwaiting' : 'feeAwaitingNoDeadline', tone: 'warning', canPay: !!fee.invoiceId, askChoice: false, notFinal };
    case 'paid':
      return { ...none, key: 'feePaid', tone: 'success' };
    case 'waived':
      return { ...none, key: 'feeWaived', tone: 'success' };
    case 'not_required':
      return none;
    case 'released':
      return { ...none, key: 'feeReleased', tone: 'error' };
    case 'refund_or_new_date':
      return { ...none, key: 'feeRefundOrNewDate', tone: 'warning', askChoice: true };
    case 'credited':
      return { ...none, key: 'feeCredited' };
    case 'refund_requested':
      return { ...none, key: 'feeRefundRequested' };
    case 'kept':
      return { ...none, key: 'feeKept' };
    case 'cancelled':
      return { ...none, key: 'feeCancelled' };
    default:
      return { ...none, notFinal };
  }
};

/**
 * The fee and transfer wording comes from the API in English (PAY-21). English shows the server's words;
 * French and Kinyarwanda show the drafted translation of the same sentence.
 */
export const serverOrTranslated = (lang: string, serverText: string | null | undefined, translated: string): string =>
  lang === 'en' && serverText ? serverText : translated;

/** Age in whole years on a day (both YYYY-MM-DD), or null for a date that is not valid or in the future. */
export const ageOn = (dateOfBirth: string, today: string): number | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOfBirth);
  const n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(today);
  if (!m || !n) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const check = new Date(Date.UTC(y, mo - 1, d));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return null;
  if (dateOfBirth > today) return null;
  let age = Number(n[1]) - y;
  if (Number(n[2]) < mo || (Number(n[2]) === mo && Number(n[3]) < d)) age -= 1;
  return age;
};

/** Today in Rwanda as YYYY-MM-DD. */
export const todayInKigali = (now = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Kigali', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

/** The age under which a parent or guardian registers the person (REG: parental consent under 16). */
export const GUARDIAN_AGE = 16;

export const ID_TYPES = ['national_id', 'passport', 'refugee_id', 'birth_certificate'] as const;
export type IdType = (typeof ID_TYPES)[number];

export interface IdentityInput { dateOfBirth: string; sex: string; idType: string; idNumber: string }
export type IdentityProblem = 'dob' | 'under16' | 'sex' | 'idType' | 'idNumber' | null;

/** The first problem of the identification fields at registration (the API checks again). */
export const identityProblem = (input: IdentityInput, today: string, opts: { child?: boolean } = {}): IdentityProblem => {
  const age = ageOn(input.dateOfBirth, today);
  if (age === null) return 'dob';
  if (!opts.child && age < GUARDIAN_AGE) return 'under16';
  if (!['male', 'female', 'other'].includes(input.sex)) return 'sex';
  if (!(ID_TYPES as readonly string[]).includes(input.idType)) return 'idType';
  if (input.idNumber.trim().length < 3) return 'idNumber';
  return null;
};
