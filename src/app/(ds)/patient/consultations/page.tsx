'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { NotebookPen } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Loading, PageHeader, Section, formatDate } from '@/components/dashboard/common';
import { useAuthHooks } from '@/hooks/useAuth';
import api from '@/lib/api/api';
import { useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import text from '@/i18n/messages/careRecords';
import appointmentText from '@/i18n/messages/appointments';

// PC07: the patient's consultations with the doctor's final notes. Working notes a doctor keeps
// during a consultation are not shown (the server leaves them out for patients).

interface Consultation {
  consultationId: string;
  finalNotes: string;
  createdAt: string;
  appointment: { appointmentType: string; scheduledDate: string; scheduledTime: string };
  doctor: { specialty: string | null; user: { profile?: { firstName: string; lastName: string | null } } };
}
interface ConsultationPage {
  consultations: Consultation[];
  pagination: { page: number; pages: number; total: number };
}

const TYPE_KEYS: Record<string, keyof typeof appointmentText.en> = {
  consultation: 'typeConsultation',
  follow_up: 'typeFollowUp',
  telemedicine: 'typeTelemedicine',
  in_person: 'typeInPerson',
};

export default function ConsultationsPage() {
  const t = useT(text);
  const ta = useT(appointmentText);
  const tc = useT(common);
  const { user } = useAuthHooks();
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['patient-health', 'consultations', page],
    queryFn: async () => (await api.get<ConsultationPage>(`/consultation/consultations/patient/${user!.userId}`, { params: { page, limit: 10 } })).data,
    enabled: Boolean(user?.userId),
  });
  const [open, setOpen] = useState<string | null>(null);
  const typeText = (type: string) => (TYPE_KEYS[type] ? ta(TYPE_KEYS[type]) : type.replace(/_/g, ' '));

  return (
    <div className="space-y-6">
      <PageHeader title={t('consultTitle')} description={t('consultDescription')} />
      <Section title={t('consultPast')}>
        {isLoading ? (
          <Loading rows={3} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !data?.consultations.length ? (
          <Empty
            icon={NotebookPen}
            action={<Button asChild variant="outline" className="h-11"><Link href="/patient/appointments">{t('bookAppointment')}</Link></Button>}
          >
            {t('consultEmpty')}
          </Empty>
        ) : (
          <ul className="divide-y divide-border">
            {data.consultations.map((c) => {
              const doc = c.doctor.user.profile;
              const long = c.finalNotes.length > 280;
              const notesId = `notes-${c.consultationId}`;
              return (
                <li key={c.consultationId} className="py-4 first:pt-0 last:pb-0 text-sm">
                  <p className="font-medium text-slate-900">
                    {formatDate(c.appointment.scheduledDate)} · {doc ? tc('doctorName', { name: `${doc.firstName} ${doc.lastName ?? ''}`.trim() }) : t('yourDoctor')}
                    {c.doctor.specialty ? <span className="font-normal text-muted-foreground"> · {c.doctor.specialty}</span> : null}
                  </p>
                  <p className="text-xs text-muted-foreground first-letter:uppercase">{typeText(c.appointment.appointmentType)}</p>
                  <p id={notesId} className="mt-2 whitespace-pre-line text-slate-700">
                    {long && open !== c.consultationId ? `${c.finalNotes.slice(0, 280)}…` : c.finalNotes}
                  </p>
                  {long ? (
                    <button
                      type="button"
                      aria-expanded={open === c.consultationId}
                      aria-controls={notesId}
                      className="mt-1 inline-flex min-h-11 items-center rounded-lg text-sm font-medium text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      onClick={() => setOpen(open === c.consultationId ? null : c.consultationId)}
                    >
                      {open === c.consultationId ? t('showLess') : t('readAll')}
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
        {data && data.pagination.pages > 1 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <Button variant="outline" className="h-11" disabled={page <= 1} onClick={() => setPage(page - 1)}>{t('newer')}</Button>
            <span className="text-muted-foreground" aria-live="polite">{t('pageOf', { page, pages: data.pagination.pages })}</span>
            <Button variant="outline" className="h-11" disabled={page >= data.pagination.pages} onClick={() => setPage(page + 1)}>{t('older')}</Button>
          </div>
        ) : null}
      </Section>
    </div>
  );
}
