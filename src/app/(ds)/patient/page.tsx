"use client";

import { useMemo, type ComponentType } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  Siren,
  ChevronRight,
  Clock,
  FlaskConical,
  MapPin,
  MessageSquareText,
  Pill,
  Receipt,
  Stethoscope,
  Video,
} from "lucide-react";
import { useAuth } from "@/lib/api/auth";
import { useMyAppointments } from "@/hooks/useAppointments";
import { useMedications } from "@/hooks/usePatient";
import { useInvoices } from "@/hooks/usePayments";
import { Button } from "@/components/ui/Button";
import { Empty, Loading, PageHeader, Section, StatCard, StatusBadge, formatRwf } from "@/components/dashboard/common";
import { CallEmergencyButton } from "@/components/emergency/CallEmergency";
import VideoCall from "@/components/consultation/VideoCall";
import HealthHighlights from "@/components/patient/HealthHighlights";
import { useEmergencyNumber } from "@/hooks/useEmergency";
import { formatDate, monthAndDay, weekdayShort } from "@/i18n/format";
import { useT } from "@/i18n/I18nProvider";
import text from "@/i18n/messages/patientHome";
import common from "@/i18n/messages/common";
import type { Appointment } from "@/types/appointment";

// Appointment date and time as one Date (scheduledDate may be "YYYY-MM-DD" or a full ISO string).
const startsAt = (a: Appointment) => new Date(`${a.scheduledDate.slice(0, 10)}T${(a.scheduledTime || "00:00").slice(0, 5)}`);
const statusOf = (a: Appointment) => a.appointmentStatus ?? a.status ?? "";
// An appointment stays "next" for 30 minutes after its start, so the patient can still join the call.
const GRACE_MS = 30 * 60 * 1000;

type Task = { href: string; title: string; text: string; icon: ComponentType<{ className?: string }>; tone: string };

export default function Page() {
  const t = useT(text);
  const tc = useT(common);
  const { user } = useAuth();
  const { number: emergencyNumber } = useEmergencyNumber();

  const { data: appointments, isLoading: isLoadingAppts } = useMyAppointments();
  const { data: medications, isLoading: isLoadingMeds } = useMedications();
  const { data: invoices, isLoading: isLoadingInvoices } = useInvoices(user?.userId ?? "");

  const upcoming = useMemo(
    () =>
      (appointments ?? [])
        .filter((a) => startsAt(a).getTime() > Date.now() - GRACE_MS && statusOf(a) !== "cancelled")
        .sort((a, b) => startsAt(a).getTime() - startsAt(b).getTime()),
    [appointments],
  );

  const pendingInvoices = useMemo(
    () => (invoices ?? []).filter((i) => (i.invoiceStatus ?? i.status) === "pending"),
    [invoices],
  );
  const amountDue = pendingInvoices.reduce((sum, i) => sum + (Number(i.totalAmount) || 0), 0);
  const completed = (appointments ?? []).filter((a) => statusOf(a) === "completed").length;

  const recent = useMemo(
    () => [...(appointments ?? [])].sort((a, b) => startsAt(b).getTime() - startsAt(a).getTime()).slice(0, 5),
    [appointments],
  );

  const nextAppt = upcoming[0];

  if (!user) return null;

  const firstName = user.profile?.firstName;
  const h = new Date().getHours();
  const greeting = h < 12 ? t("greetingMorning") : h < 18 ? t("greetingAfternoon") : t("greetingEvening");
  const doctorName = (a: Appointment) => (a.doctor ? tc("doctorName", { name: `${a.doctor.firstName} ${a.doctor.lastName}` }) : tc("doctor"));

  // The most common tasks, as large tiles (easy to tap on a phone, readable with large text).
  const tasks: Task[] = [
    { href: "/patient/search", title: t("bookTitle"), text: t("bookText"), icon: CalendarPlus, tone: "bg-brand-50 text-brand-700" },
    { href: "/patient/appointments", title: t("apptsTitle"), text: t("apptsText"), icon: CalendarClock, tone: "bg-sky-50 text-sky-700" },
    { href: "/patient/prescriptions", title: t("medsTitle"), text: t("medsText"), icon: Pill, tone: "bg-violet-50 text-violet-700" },
    { href: "/patient/lab-results", title: t("resultsTitle"), text: t("resultsText"), icon: FlaskConical, tone: "bg-emerald-50 text-emerald-700" },
    { href: "/patient/invoices", title: t("billsTitle"), text: t("billsText"), icon: Receipt, tone: "bg-amber-50 text-amber-800" },
    { href: "/patient/intake", title: t("concernTitle"), text: t("concernText"), icon: MessageSquareText, tone: "bg-slate-100 text-slate-700" },
  ];

  const tile = monthAndDay(nextAppt ? startsAt(nextAppt) : null);

  return (
    <div className="space-y-6">
      <PageHeader
        title={firstName ? t("greetingName", { greeting, name: firstName }) : greeting}
        description={t("description")}
        actions={
          <Button asChild size="lg">
            <Link href="/patient/search">
              <CalendarPlus aria-hidden /> {t("bookAppointment")}
            </Link>
          </Button>
        }
      />

      {/* Emergency first: always visible, one tap to SOS or to call. */}
      <section aria-labelledby="sos-title" className="flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-rose-600 text-white">
            <Siren className="size-6" aria-hidden />
          </span>
          <div>
            <h2 id="sos-title" className="text-lg font-semibold text-rose-950">{t("sosTitle")}</h2>
            <p className="text-sm text-rose-900">{t("sosText", { number: emergencyNumber })}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="destructive" size="lg" className="min-w-28">
            <Link href="/patient/emergency">
              <Siren aria-hidden /> {t("sosButton")}
            </Link>
          </Button>
          <CallEmergencyButton size="lg" className="bg-white text-rose-700 ring-1 ring-rose-300 hover:bg-rose-100" />
        </div>
      </section>

      {pendingInvoices.length > 0 ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between" role="status">
          <p className="text-sm font-medium text-amber-950">{t("billsDueNotice", { count: pendingInvoices.length, amount: formatRwf(amountDue) })}</p>
          <Button asChild>
            <Link href="/patient/invoices">{t("payNow")}</Link>
          </Button>
        </div>
      ) : null}

      <nav aria-label={t("quickActions")}>
        <h2 className="sr-only">{t("quickActions")}</h2>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {tasks.map(({ href, title, text: hint, icon: Icon, tone }) => (
            <li key={href}>
              <Link
                href={href}
                className="group flex h-full min-h-24 flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-card)] transition hover:border-brand-200 hover:shadow-[var(--shadow-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center"
              >
                <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${tone}`}>
                  <Icon className="size-6" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold text-slate-900">{title}</span>
                  <span className="block text-sm text-muted-foreground">{hint}</span>
                </span>
                <ChevronRight className="hidden size-5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600 sm:block" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("upcoming")} value={isLoadingAppts ? "—" : upcoming.length} hint={t("upcomingHint")} icon={CalendarClock} tone="blue" />
        <StatCard label={t("completed")} value={isLoadingAppts ? "—" : completed} hint={t("completedHint")} icon={CalendarCheck} tone="green" />
        <StatCard
          label={t("invoicesDue")}
          value={isLoadingInvoices ? "—" : pendingInvoices.length}
          hint={pendingInvoices.length > 0 ? t("toPay", { amount: formatRwf(amountDue) }) : t("nothingToPay")}
          icon={Receipt}
          tone="amber"
        />
        <StatCard label={t("medications")} value={isLoadingMeds ? "—" : (medications?.length ?? 0)} hint={t("onRecord")} icon={Pill} tone="violet" />
      </div>

      <HealthHighlights />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Section
            title={t("nextAppointment")}
            action={
              nextAppt ? (
                <div className="flex items-center gap-2">
                  <StatusBadge value={statusOf(nextAppt)} />
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/patient/appointments">
                      {tc("manage")} <ChevronRight aria-hidden />
                    </Link>
                  </Button>
                </div>
              ) : undefined
            }
            className="h-full"
          >
            {isLoadingAppts ? (
              <Loading rows={2} />
            ) : nextAppt ? (
              <div className="space-y-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                    <div className="text-center leading-tight">
                      <p className="text-[11px] font-semibold uppercase">{tile.month}</p>
                      <p className="text-2xl font-semibold">{tile.day}</p>
                    </div>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="text-lg font-semibold text-slate-900">{doctorName(nextAppt)}</p>
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Stethoscope className="size-4 shrink-0" aria-hidden />
                      {nextAppt.doctor?.specialty || t("generalPractice")}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      <Clock className="size-3.5" aria-hidden /> {t("dateAndTime")}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {weekdayShort(startsAt(nextAppt))}, {formatDate(nextAppt.scheduledDate.slice(0, 10), "medium")} · {nextAppt.scheduledTime?.slice(0, 5)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      {nextAppt.appointmentType === "telemedicine" ? <Video className="size-3.5" aria-hidden /> : <MapPin className="size-3.5" aria-hidden />} {t("where")}
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-900">
                      {nextAppt.appointmentType === "telemedicine" ? t("video") : t("inPerson")}
                    </p>
                  </div>
                </div>

                {nextAppt.reason || nextAppt.notes ? (
                  <p className="text-sm text-slate-600">
                    {nextAppt.reason}
                    {nextAppt.reason && nextAppt.notes ? " · " : ""}
                    {nextAppt.notes}
                  </p>
                ) : null}

                <div className="border-t border-border pt-4">
                  <VideoCall appointmentId={nextAppt.appointmentId} />
                </div>
              </div>
            ) : (
              <Empty
                icon={CalendarClock}
                action={
                  <Button asChild>
                    <Link href="/patient/search">{t("bookAppointment")}</Link>
                  </Button>
                }
              >
                {t("noUpcoming")}
              </Empty>
            )}
          </Section>
        </div>

        <Section
          title={t("medications")}
          action={
            <Button variant="ghost" size="sm" asChild>
              <Link href="/patient/medications">{tc("manage")}</Link>
            </Button>
          }
        >
          {isLoadingMeds ? (
            <Loading rows={2} />
          ) : medications && medications.length > 0 ? (
            <ul className="space-y-2">
              {medications.map((m) => (
                <li key={m.medicationId} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-violet-50 text-violet-600">
                    <Pill className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{m.medicationName}</p>
                    <p className="truncate text-xs text-muted-foreground">{m.frequency}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={Pill}>{t("noMedications")}</Empty>
          )}
        </Section>
      </div>

      <Section
        title={t("recentAppointments")}
        action={
          <Button variant="ghost" size="sm" asChild>
            <Link href="/patient/appointments">{tc("viewAll")}</Link>
          </Button>
        }
        flush
      >
        {isLoadingAppts ? (
          <div className="p-5">
            <Loading />
          </div>
        ) : recent.length === 0 ? (
          <Empty icon={CalendarClock}>{t("recentEmpty")}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {recent.map((a) => (
              <li key={a.appointmentId} className="flex items-center gap-3 px-5 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500">
                  <Stethoscope className="size-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {doctorName(a)}
                    {a.doctor?.specialty ? <span className="font-normal text-muted-foreground"> · {a.doctor.specialty}</span> : null}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(a.scheduledDate.slice(0, 10), "medium")} · {a.scheduledTime?.slice(0, 5)}
                  </p>
                </div>
                <StatusBadge value={statusOf(a)} />
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
