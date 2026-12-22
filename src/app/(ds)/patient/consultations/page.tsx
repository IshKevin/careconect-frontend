'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { NotebookPen } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, Loading, Notice, PageHeader, Section, errorText, formatDate } from '@/components/dashboard/common';
import { useAuthHooks } from '@/hooks/useAuth';
import api from '@/lib/api/api';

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

export default function ConsultationsPage() {
  const { user } = useAuthHooks();
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useQuery({
    queryKey: ['patient-health', 'consultations', page],
    queryFn: async () => (await api.get<ConsultationPage>(`/consultation/consultations/patient/${user!.userId}`, { params: { page, limit: 10 } })).data,
    enabled: Boolean(user?.userId),
  });
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Consultations" description="Notes from your past consultations, written by your doctor." />
      {error ? <Notice tone="error">{errorText(error)}</Notice> : null}
      <Section title="Past consultations">
        {isLoading ? (
          <Loading rows={3} />
        ) : !data?.consultations.length ? (
          <Empty icon={NotebookPen}>No consultations yet.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {data.consultations.map((c) => {
              const doc = c.doctor.user.profile;
              const long = c.finalNotes.length > 280;
              return (
                <li key={c.consultationId} className="py-4 first:pt-0 last:pb-0 text-sm">
                  <p className="font-medium text-slate-900">
                    {formatDate(c.appointment.scheduledDate)} · {doc ? `Dr. ${doc.firstName} ${doc.lastName ?? ''}` : 'Your doctor'}
                    {c.doctor.specialty ? <span className="font-normal text-muted-foreground"> · {c.doctor.specialty}</span> : null}
                  </p>
                  <p className="text-xs capitalize text-muted-foreground">{c.appointment.appointmentType.replace(/_/g, ' ')}</p>
                  <p className="mt-2 whitespace-pre-line text-slate-700">
                    {long && open !== c.consultationId ? `${c.finalNotes.slice(0, 280)}…` : c.finalNotes}
                  </p>
                  {long ? (
                    <button className="mt-1 text-xs font-medium text-brand-700" onClick={() => setOpen(open === c.consultationId ? null : c.consultationId)}>
                      {open === c.consultationId ? 'Show less' : 'Read all'}
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
        {data && data.pagination.pages > 1 ? (
          <div className="mt-4 flex items-center gap-2 text-sm">
            <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Newer</Button>
            <span className="text-muted-foreground">Page {page} of {data.pagination.pages}</span>
            <Button size="sm" variant="outline" disabled={page >= data.pagination.pages} onClick={() => setPage(page + 1)}>Older</Button>
          </div>
        ) : null}
      </Section>
    </div>
  );
}
