'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { CalendarDays, HeartPulse, Phone, ShieldCheck, Video, UserRoundCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Loading, Notice, PageHeader, Section, errorText } from '@/components/dashboard/common';
import { useConsents, useSetConsent } from '@/hooks/usePatientHealth';

// PA01: what IsanoMed is, what it is not, and the steps to get going. Ends with the privacy notice
// (required) and the video consultation agreement (optional, asked again before a first call).

const STEPS = [
  { icon: UserRoundCheck, title: 'Complete your health profile', text: 'Allergies, medicines and past conditions help your doctor treat you safely.', href: '/patient/profile' },
  { icon: Phone, title: 'Add an emergency contact', text: 'Someone we can reach if you need help. They confirm by email first.', href: '/patient/emergency-contacts' },
  { icon: CalendarDays, title: 'Book an appointment', text: 'Find a doctor by specialty, facility or date, in person or by video.', href: '/patient/search' },
  { icon: HeartPulse, title: 'Track how you feel', text: 'Record measurements and symptoms, and see them on your health timeline.', href: '/patient/measurements' },
];

export default function WelcomePage() {
  const router = useRouter();
  const { data: consents, isLoading } = useConsents();
  const setConsent = useSetConsent();
  const [readNotice, setReadNotice] = useState(false);
  const [video, setVideo] = useState(true);

  const privacy = consents?.find((c) => c.purpose === 'privacy_notice');
  const telemedicine = consents?.find((c) => c.purpose === 'telemedicine');
  const done = privacy?.status === 'granted' && !privacy.needsReview;

  const finish = async () => {
    try {
      await setConsent.mutateAsync({ purpose: 'privacy_notice', decision: 'granted' });
      if (video && telemedicine?.status !== 'granted') await setConsent.mutateAsync({ purpose: 'telemedicine', decision: 'granted' });
      toast.success('You are all set');
      router.push('/patient');
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Welcome to IsanoMed" description="How IsanoMed works, what it can and cannot do, and how your information is used." />

      <Notice tone="warning">
        <strong>IsanoMed is not an emergency service.</strong> If you or someone else is in danger, call <a className="font-semibold underline" href="tel:912">912</a> (SAMU ambulance) or go to the nearest hospital.
      </Notice>

      <Section title="What IsanoMed does">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          <li>Book appointments with verified doctors and facilities, in person or by video.</li>
          <li>Keep your health record in one place: allergies, medicines, history, measurements and care plans.</li>
          <li>Pay invoices, and let a family member or sponsor pay for you.</li>
        </ul>
        <h4 className="mt-5 text-sm font-semibold text-slate-900">What it cannot do</h4>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          <li>It does not diagnose you. Symptom check-ins and readings are records for you and your doctor.</li>
          <li>A video consultation cannot replace an examination in person. Your doctor may ask you to visit a facility.</li>
          <li>Messages and readings are not watched around the clock.</li>
        </ul>
      </Section>

      <Section title="Getting started">
        <ol className="grid gap-3 sm:grid-cols-2">
          {STEPS.map(({ icon: Icon, title, text, href }, i) => (
            <li key={title}>
              <Link href={href} className="flex h-full gap-3 rounded-xl border border-border p-4 transition hover:border-brand-200 hover:bg-brand-50/40">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="size-4" /></span>
                <span>
                  <span className="block text-sm font-medium text-slate-900">{i + 1}. {title}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Your information" description={privacy ? `Privacy notice, version ${privacy.currentVersion}` : undefined}>
        {isLoading || !privacy ? (
          <Loading rows={2} />
        ) : (
          <div className="space-y-4 text-sm text-slate-700">
            <p>{privacy.description}</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Only you, the doctors who treat you, and people you allow (such as a sponsor you give medical access) can see your health record.</li>
              <li>Every time someone opens your record it is logged. You can see the list under <Link className="text-brand-700 underline" href="/patient/access-history">Who viewed my record</Link>.</li>
              <li>You choose separately whether your information may be used for research, AI assistance or news. You can change these choices at any time under <Link className="text-brand-700 underline" href="/patient/consents">Privacy &amp; consent</Link>.</li>
            </ul>
            {done ? (
              <Notice tone="success">You read this notice on {new Date(privacy.recordedAt!).toLocaleDateString('en-GB')}.</Notice>
            ) : (
              <>
                <label className="flex items-start gap-3 rounded-xl border border-border p-3">
                  <input type="checkbox" className="mt-1 size-4" checked={readNotice} onChange={(e) => setReadNotice(e.target.checked)} />
                  <span>I have read how IsanoMed stores and uses my information.</span>
                </label>
                {telemedicine?.status !== 'granted' ? (
                  <label className="flex items-start gap-3 rounded-xl border border-border p-3">
                    <input type="checkbox" className="mt-1 size-4" checked={video} onChange={(e) => setVideo(e.target.checked)} />
                    <span>
                      <span className="flex items-center gap-1.5 font-medium text-slate-900"><Video className="size-4" /> I agree to video consultations</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{telemedicine?.description} Optional: you can decide later.</span>
                    </span>
                  </label>
                ) : null}
                <Button onClick={finish} disabled={!readNotice || setConsent.isPending}>
                  <ShieldCheck className="size-4" /> {setConsent.isPending ? 'Saving…' : 'Continue'}
                </Button>
              </>
            )}
          </div>
        )}
      </Section>
    </div>
  );
}
