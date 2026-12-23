'use client';

import { useState } from 'react';
import { CheckCircle2, ShieldX } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { day, field, when } from '@/components/clinical/shared';
import { itemLine } from '@/components/clinical/PrescriptionsSection';
import { verifyPrescription } from '@/lib/api/clinical';
import type { PrescriptionVerification } from '@/types/clinical';

// CL13: check a prescription by its 10-character code. The server re-checks the signature, so a
// changed prescription shows as tampered.

const VERDICT: Record<PrescriptionVerification['verdict'], { tone: 'success' | 'error' | 'warning'; text: string }> = {
  valid: { tone: 'success', text: 'Valid: signed, unchanged, not cancelled and not expired.' },
  tampered: { tone: 'error', text: 'Tampered: the content does not match what the doctor signed. Do not dispense. Report it.' },
  cancelled: { tone: 'warning', text: 'Cancelled by the prescriber or an administrator. Do not dispense.' },
  already_dispensed: { tone: 'warning', text: 'Already dispensed by a pharmacy. It cannot be used again.' },
  expired: { tone: 'warning', text: 'Expired. Do not dispense; the patient needs a new prescription.' },
};

export default function VerifyPrescriptionPage() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<PrescriptionVerification | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const check = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.replace(/\s+/g, '').toUpperCase();
    if (!/^[A-Z0-9]{10}$/.test(clean)) return setError('Codes are 10 letters and digits');
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await verifyPrescription(clean));
    } catch (err) {
      setError((err as { response?: { status?: number } }).response?.status === 404 ? 'No prescription has this code.' : errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Verify a prescription" description="Enter the code printed on the prescription." />
      <Section title="Code">
        <form onSubmit={check} className="flex max-w-md gap-2">
          <input className={`${field} font-mono uppercase tracking-widest`} value={code} onChange={(e) => setCode(e.target.value)} maxLength={14} aria-label="Verification code" autoComplete="off" />
          <Button type="submit" disabled={busy}>Check</Button>
        </form>
      </Section>
      {error ? <Notice tone="error">{error}</Notice> : null}
      {result ? (
        <Section title={<span className="flex items-center gap-2">{result.verdict === 'valid' ? <CheckCircle2 className="size-5 text-emerald-600" /> : <ShieldX className="size-5 text-rose-600" />} Result <StatusBadge value={result.verdict} /></span>}>
          <div className="space-y-3 text-sm">
            <Notice tone={VERDICT[result.verdict].tone}>{VERDICT[result.verdict].text}</Notice>
            <dl className="grid grid-cols-[9rem_1fr] gap-x-3 gap-y-1">
              <dt className="text-muted-foreground">Prescriber</dt>
              <dd>{result.prescriber.name ?? '—'}{result.prescriber.licence ? ` · licence ${result.prescriber.licence}` : ''}</dd>
              <dt className="text-muted-foreground">Registration now</dt>
              <dd>{result.prescriber.verifiedNow ? 'Verified' : <span className="font-medium text-amber-700">Not verified today</span>}</dd>
              <dt className="text-muted-foreground">Signed</dt>
              <dd>{when(result.signedAt)}</dd>
              <dt className="text-muted-foreground">Valid until</dt>
              <dd>{day(result.validUntil)}</dd>
            </dl>
            {result.items.length ? (
              <ul className="list-disc space-y-0.5 pl-5">
                {result.items.map((i, k) => <li key={k}>{itemLine(i)}{i.instructions ? ` · ${i.instructions}` : ''}</li>)}
              </ul>
            ) : null}
          </div>
        </Section>
      ) : null}
    </div>
  );
}
