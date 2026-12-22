'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ChevronRight, MessageSquareText, Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { useIntakes, useStartIntake } from '@/hooks/useIntake';
import { useConsents } from '@/hooks/usePatientHealth';

// Section 6.2: the patient describes a concern, then answers questions from an approved list.
// The answers go to the doctor. IsanoMed does not diagnose.

export default function IntakeListPage() {
  const router = useRouter();
  const { data: intakes, isLoading, error } = useIntakes();
  const { data: consents } = useConsents();
  const start = useStartIntake();
  const [concern, setConcern] = useState('');
  const aiConsent = consents?.find((c) => c.purpose === 'ai_assistance')?.status === 'granted';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!concern.trim()) return toast.error('Describe your concern');
    try {
      const intake = await start.mutateAsync({ concern: concern.trim() });
      router.push(`/patient/intake/${intake.intakeId}`);
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Describe a concern" description="Tell us what is wrong and answer a few questions. Your answers go to your doctor before your appointment." />

      <Notice tone="error">
        <p className="font-semibold">Not for emergencies.</p>
        <p className="mt-1">If you have chest pain, difficulty breathing, heavy bleeding or signs of a stroke, call 912 now.</p>
        <Button asChild size="sm" variant="destructive" className="mt-2"><a href="tel:912"><Phone className="size-4" /> Call 912</a></Button>
      </Notice>

      <Section title="What is the problem?">
        <form onSubmit={submit} className="space-y-4">
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium text-slate-700">In your own words</span>
            <textarea
              className="min-h-28 rounded-lg border border-input bg-card px-3 py-2 text-sm"
              maxLength={2000}
              placeholder="For example: I have had a cough and a sore throat since Monday."
              value={concern}
              onChange={(e) => setConcern(e.target.value)}
            />
            <span className="text-xs text-muted-foreground">{concern.length}/2000</span>
          </label>
          <p className="text-xs text-muted-foreground">
            {aiConsent
              ? 'You agreed to AI assistance: an automated tool may help choose questions and summarise your answers for your doctor. A doctor makes every decision.'
              : 'AI assistance is off, so you will get the standard questions. '}
            {!aiConsent ? <Link href="/patient/consents" className="underline">Change this in Privacy & consent</Link> : null}
          </p>
          <Button type="submit" disabled={start.isPending}>{start.isPending ? 'Starting…' : 'Continue'}</Button>
        </form>
      </Section>

      <Section title="Earlier">
        {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
        {isLoading ? (
          <Loading rows={2} />
        ) : !intakes?.length ? (
          <Empty icon={MessageSquareText}>Nothing yet.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {intakes.map((i) => (
              <li key={i.intakeId}>
                <Link href={`/patient/intake/${i.intakeId}`} className="flex items-center gap-3 py-3 text-sm hover:bg-slate-50">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-900">{i.concern}</p>
                    <p className="text-muted-foreground">{new Date(i.createdAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                  </div>
                  <StatusBadge value={i.status} />
                  <ChevronRight className="size-4 text-slate-400" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
