'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useAuthHooks } from '@/hooks/useAuth';
import api from '@/lib/api/api';
import { Search, Stethoscope, Calendar, Filter, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Empty, ErrorState, PageHeader, errorText } from '@/components/dashboard/common';
import { localDate, useInBrowser } from '@/lib/local-time';
import { useT } from '@/i18n/I18nProvider';
import common from '@/i18n/messages/common';
import text from '@/i18n/messages/doctorSearch';
import { LicenceBadge } from '@/components/billing/LicenceBadge';

interface Doctor {
  doctorId: string;
  specialty: string;
  facilityName?: string | null;
  /** DOC-4: only licensed doctors are listed. */
  licence?: { status: string; number: string; validTo?: string | null } | null;
  user: {
    profile?: {
      firstName: string;
      lastName: string;
    };
  };
}

interface ApiResponse<T> {
  data: T;
}

export default function SearchDoctorsPage() {
  const t = useT(text);
  const tc = useT(common);
  const inBrowser = useInBrowser();
  const { user } = useAuthHooks();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('All');
  // PC01: only doctors with an open slot on this day (checked by the server against their schedule).
  const [availableOn, setAvailableOn] = useState('');
  // Bumped by "Try again" to load the list once more.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get<ApiResponse<Doctor[]>>('/doctors/public/search', {
          params: { limit: 100, ...(availableOn ? { availableOn } : {}) },
        });
        setDoctors(Array.isArray(response.data.data) ? response.data.data : []);
      } catch (err: unknown) {
        setError(errorText(err, t('errLoad')));
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
    // t is left out on purpose: a language change remounts the page anyway.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableOn, attempt]);

  const specialties = useMemo(() => {
    const s = new Set(doctors.map(d => d.specialty));
    return ['All', ...Array.from(s)];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    return doctors.filter(d => {
      const name = `${d.user.profile?.firstName} ${d.user.profile?.lastName}`.toLowerCase();
      const q = searchQuery.toLowerCase();
      const matchSearch = name.includes(q) || d.specialty.toLowerCase().includes(q) || (d.facilityName ?? '').toLowerCase().includes(q);
      const matchSpecialty = selectedSpecialty === 'All' || d.specialty === selectedSpecialty;
      return matchSearch && matchSpecialty;
    });
  }, [doctors, searchQuery, selectedSpecialty]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('title')}
        description={t('description')}
      />

      {/* Search and filters */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_220px_180px]">
          <label className="grid gap-1.5">
            <span className="text-sm font-medium text-slate-700">{t('search')}</span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <Input
                type="search"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-11 pl-9"
              />
            </div>
          </label>

          <label className="grid gap-1.5">
            <span className="text-sm font-medium text-slate-700">{t('specialty')}</span>
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="h-11 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20"
              >
                {specialties.map(s => (
                  <option key={s} value={s}>{s === 'All' ? t('allSpecialties') : s}</option>
                ))}
              </select>
            </div>
          </label>

          <label className="grid gap-1.5">
            <span className="text-sm font-medium text-slate-700">{t('availableOn')}</span>
            <Input type="date" className="h-11" min={inBrowser ? localDate() : undefined} value={availableOn} onChange={(e) => setAvailableOn(e.target.value)} />
          </label>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
          <ErrorState message={error} onRetry={() => setAttempt((n) => n + 1)} />
        </div>
      ) : null}

      {/* Results */}
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {loading && doctors.length === 0 ? t('loadingDoctors') : t('found', { count: filteredDoctors.length })}
        </p>

        {loading && doctors.length === 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            <span className="sr-only">{tc('loading')}</span>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : filteredDoctors.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDoctors.map((doctor) => (
              <div
                key={doctor.doctorId}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] transition hover:shadow-[var(--shadow-raised)]"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-base font-semibold text-brand-700" aria-hidden>
                    {doctor.user.profile?.firstName?.[0]}{doctor.user.profile?.lastName?.[0]}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-900">{tc('doctorName', { name: `${doctor.user.profile?.firstName ?? ''} ${doctor.user.profile?.lastName ?? ''}`.trim() })}</h3>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Stethoscope className="size-3.5 shrink-0" aria-hidden />
                      <span className="truncate">{doctor.specialty}</span>
                    </p>
                    {doctor.facilityName ? <p className="truncate text-xs text-muted-foreground">{doctor.facilityName}</p> : null}
                  </div>
                </div>
                <LicenceBadge licence={doctor.licence} />

                <Button asChild className="mt-auto h-11 w-full">
                  <Link href={`/patient/appointments?doctorId=${encodeURIComponent(doctor.doctorId)}${availableOn ? `&date=${availableOn}` : ''}#book`}>
                    <Calendar aria-hidden /> {t('book')}
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        ) : !loading && !error && (
          <div className="rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]">
            <Empty
              icon={UserRound}
              action={
                <Button variant="outline" className="h-11" onClick={() => { setSearchQuery(''); setSelectedSpecialty('All'); setAvailableOn(''); }}>
                  {t('clearFilters')}
                </Button>
              }
            >
              {searchQuery
                ? selectedSpecialty !== 'All'
                  ? t('noMatchQueryIn', { query: searchQuery, specialty: selectedSpecialty })
                  : t('noMatchQuery', { query: searchQuery })
                : t('noDoctors')}
            </Empty>
          </div>
        )}
      </div>
    </div>
  );
}
