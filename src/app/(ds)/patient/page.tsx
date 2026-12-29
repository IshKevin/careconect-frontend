"use client";

import { useMemo, type ComponentType, type ReactNode } from "react";
import Link from "next/link";
import {
  Activity,
  CalendarClock,
  CalendarPlus,
  Siren,
  ChevronRight,
  Clock,
  MapPin,
  MessageSquare,
  Pill,
  Receipt,
  Sparkles,
  Stethoscope,
  Video,
  CircleCheckBig,
} from "lucide-react";
import { useAuth } from "@/lib/api/auth";
import { useMyAppointments } from "@/hooks/useAppointments";
import { useMedications } from "@/hooks/usePatient";
import { useInvoices } from "@/hooks/usePayments";
import { useFeatures } from "@/hooks/usePlatform";
import type { FeatureKey } from "@/types/platform";
import { useMeasurements } from "@/hooks/usePatientHealth";
import { useEmergencyNumber, useOwnCases } from "@/hooks/useEmergency";
import { Button } from "@/components/ui/Button";
import { AllCaughtUp, Empty, Hero, Loading, Section, StatCard, StatusBadge, formatRwf } from "@/components/dashboard/common";
import { CallEmergencyButton } from "@/components/emergency/CallEmergency";
import VideoCall from "@/components/consultation/VideoCall";
import HealthHighlights from "@/components/patient/HealthHighlights";
import { IsanoCard } from "@/components/patient/IsanoCard";
import { SeeDoctorNow } from "@/components/patient/SeeDoctorNow";
import TrendChart from "@/components/patient/TrendChart";
import { formatDate, monthAndDay, weekdayShort } from "@/i18n/format";
import { useT } from "@/i18n/I18nProvider";
import text from "@/i18n/messages/patientHome";
import aiText from "@/i18n/messages/aiHub";
import measurementText from "@/i18n/messages/measurements";
import common from "@/i18n/messages/common";
import type { Appointment } from "@/types/appointment";
import type { Measurement } from "@/types/patient-health";

// Appointment date and time as one Date (scheduledDate may be "YYYY-MM-DD" or a full ISO string).
const startsAt = (a: Appointment) => new Date(`${a.scheduledDate.slice(0, 10)}T${(a.scheduledTime || "00:00").slice(0, 5)}`);
const statusOf = (a: Appointment) => a.appointmentStatus ?? a.status ?? "";
// An appointment stays "next" for 30 minutes after its start, so the patient can still join the call.
const GRACE_MS = 30 * 60 * 1000;
const SOON_MS = 2 * 86_400_000;
const WATCH_MS = 7 * 86_400_000;
const OPEN_CASE = ["open", "acknowledged", "escalated"];

type MKey = keyof typeof measurementText.en;
const TYPE_KEY: Record<string, MKey> = {
  blood_pressure: "typeBloodPressure",
  heart_rate: "typeHeartRate",
  temperature: "typeTemperature",
  oxygen_saturation: "typeOxygenSaturation",
  blood_glucose: "typeBloodGlucose",
  respiratory_rate: "typeRespiratoryRate",
  weight: "typeWeight",
  height: "typeHeight",
};
const FLAG_KEY: Record<string, MKey> = { low: "flagLow", high: "flagHigh", urgent: "flagUrgent", unassessed: "flagUnassessed", normal: "flagNormal" };

type Action = { href: string; label: string; icon: ComponentType<{ className?: string }>; tone: string; feature: FeatureKey };

export default function Page() {
  const t = useT(text);
  const ta = useT(aiText);
  const tm = useT(measurementText);
  const tc = useT(common);
  const { user } = useAuth();
  // Features the administrator switched off are not shown (the API refuses them anyway).
  const { isOn } = useFeatures();
  const { number: emergencyNumber } = useEmergencyNumber();

  const { data: appointments, isLoading: isLoadingAppts } = useMyAppointments();
  const { data: medications, isLoading: isLoadingMeds } = useMedications();
  const { data: invoices } = useInvoices(user?.userId ?? "");
  const { data: readings } = useMeasurements();
  const { data: cases } = useOwnCases();

  const upcoming = useMemo(
    () =>
      (appointments ?? [])
        .filter((a) => startsAt(a).getTime() > Date.now() - GRACE_MS && statusOf(a) !== "cancelled")
        .sort((a, b) => startsAt(a).getTime() - startsAt(b).getTime()),
    [appointments],
  );
  const pendingInvoices = useMemo(() => (invoices ?? []).filter((i) => (i.invoiceStatus ?? i.status) === "pending"), [invoices]);
  const amountDue = pendingInvoices.reduce((sum, i) => sum + (Number(i.totalAmount) || 0), 0);
  const recent = useMemo(
    () => [...(appointments ?? [])].sort((a, b) => startsAt(b).getTime() - startsAt(a).getTime()).slice(0, 5),
    [appointments],
  );
  const openCase = (cases ?? []).find((c) => OPEN_CASE.includes(c.status));

  // The chart: the measurement type with the most readings (blood pressure first when tied).
  const chart = useMemo(() => {
    const byType = new Map<string, Measurement[]>();
    for (const r of readings ?? []) byType.set(r.type, [...(byType.get(r.type) ?? []), r]);
    const best = [...byType.entries()].sort((a, b) => b[1].length - a[1].length || (a[0] === "blood_pressure" ? -1 : 1))[0];
    if (!best) return null;
    const [type, list] = best;
    const last = [...list].sort((a, b) => a.measuredAt.localeCompare(b.measuredAt)).slice(-20);
    return {
      type,
      name: TYPE_KEY[type] ? tm(TYPE_KEY[type]) : list[0].label,
      unit: list[0].unit === "mg/dL" ? "mmol/L" : list[0].unit,
      twoValues: list.some((r) => r.value2 !== null),
      points: last.map((r) => ({ at: r.measuredAt, values: [r.unit === "mg/dL" ? Math.round((r.value / 18) * 10) / 10 : r.value, ...(r.value2 !== null ? [r.value2] : [])] })),
    };
  }, [readings, tm]);
  const watch = (readings ?? [])
    .filter((r) => ["high", "low", "urgent"].includes(r.flag) && Date.now() - new Date(r.measuredAt).getTime() < WATCH_MS)
    .sort((a, b) => b.measuredAt.localeCompare(a.measuredAt))[0];

  const nextAppt = upcoming[0];
  if (!user) return null;

  const firstName = user.profile?.firstName;
  const h = new Date().getHours();
  const greeting = h < 12 ? t("greetingMorning") : h < 18 ? t("greetingAfternoon") : t("greetingEvening");
  const doctorName = (a: Appointment) => (a.doctor ? tc("doctorName", { name: `${a.doctor.firstName} ${a.doctor.lastName}` }) : tc("doctor"));
  const apptWhen = (a: Appointment) => {
    const time = a.scheduledTime?.slice(0, 5) ?? "";
    const day = a.scheduledDate.slice(0, 10);
    return day === new Date().toLocaleDateString("en-CA") ? t("today", { time }) : t("onDate", { date: `${weekdayShort(startsAt(a))} ${formatDate(day, "medium")}`, time });
  };
  const apptWhere = (a: Appointment) => (a.appointmentType === "telemedicine" ? t("video") : t("inPerson"));

  // The single most important thing for the hero.
  let focus: { icon: ComponentType<{ className?: string }>; title: string; text: string; href: string; action: string } | null = null;
  const soon = nextAppt && startsAt(nextAppt).getTime() - Date.now() < SOON_MS;
  if (nextAppt && soon) {
    focus = { icon: CalendarClock, title: t("focusApptTitle", { when: apptWhen(nextAppt) }), text: t("focusApptText", { doctor: doctorName(nextAppt), where: apptWhere(nextAppt) }), href: "/patient/appointments", action: t("focusApptAction") };
  } else if (pendingInvoices.length > 0) {
    focus = { icon: Receipt, title: t("focusBillTitle", { amount: formatRwf(amountDue) }), text: t("focusBillText", { count: pendingInvoices.length }), href: "/patient/invoices", action: t("payNow") };
  } else if (watch) {
    const value = `${watch.value}${watch.value2 !== null ? `/${watch.value2}` : ""} ${watch.unit}`;
    focus = {
      icon: Activity,
      title: t("focusReadingTitle", { name: TYPE_KEY[watch.type] ? tm(TYPE_KEY[watch.type]) : watch.label }),
      text: t("focusReadingText", { value, date: formatDate(watch.measuredAt, "medium"), flag: tm(FLAG_KEY[watch.flag] ?? "flagUnassessed") }),
      href: "/patient/measurements",
      action: t("focusReadingAction"),
    };
  } else if (nextAppt) {
    focus = { icon: CalendarClock, title: t("focusApptTitle", { when: apptWhen(nextAppt) }), text: t("focusApptText", { doctor: doctorName(nextAppt), where: apptWhere(nextAppt) }), href: "/patient/appointments", action: t("focusApptAction") };
  }
  const FocusIcon = focus?.icon ?? CircleCheckBig;

  const actions: Action[] = ([
    { href: "/patient/search", label: t("bookTitle"), icon: CalendarPlus, tone: "bg-brand-50 text-brand-700", feature: "doctor_booking" },
    { href: "/patient/ai", label: t("actionAi"), icon: Sparkles, tone: "bg-violet-50 text-violet-700", feature: "isano_companion" },
    { href: "/patient/measurements", label: t("actionReading"), icon: Activity, tone: "bg-emerald-50 text-emerald-700", feature: "health_readings" },
    { href: "/patient/messages", label: t("actionMessages"), icon: MessageSquare, tone: "bg-sky-50 text-sky-700", feature: "patient_messaging" },
  ] satisfies Action[]).filter((a) => isOn(a.feature));

  // Stat cards: only the ones with something in them.
  const stats: ReactNode[] = [];
  if (upcoming.length > 0) stats.push(<StatCard key="up" label={t("upcoming")} value={upcoming.length} hint={t("upcomingHint")} icon={CalendarClock} tone="blue" />);
  if (pendingInvoices.length > 0)
    stats.push(<StatCard key="bills" label={t("invoicesDue")} value={pendingInvoices.length} hint={t("toPay", { amount: formatRwf(amountDue) })} icon={Receipt} tone="amber" />);
  if ((medications?.length ?? 0) > 0) stats.push(<StatCard key="meds" label={t("medications")} value={medications!.length} hint={t("onRecord")} icon={Pill} tone="violet" />);
  const statsReady = !isLoadingAppts && !isLoadingMeds;

  const tile = monthAndDay(nextAppt ? startsAt(nextAppt) : null);

  return (
    <div className="space-y-6">
      {openCase ? (
        <section aria-labelledby="sos-open-title" className="flex flex-col gap-4 rounded-3xl bg-[#be123c] p-5 text-white shadow-[var(--shadow-raised)] sm:flex-row sm:items-center sm:justify-between">
          {/* Fixed colour: the dark theme lightens rose-600/700 (for text), which would put white text on light pink. */}
          <div className="flex items-start gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/20"><Siren className="size-6" aria-hidden /></span>
            <div>
              <h2 id="sos-open-title" className="text-lg font-semibold text-white">{t("sosOpenTitle")}</h2>
              <p className="text-sm text-white/90">{t("sosOpenText")}</p>
            </div>
          </div>
          <Button asChild size="lg" className="bg-white text-[#9f1239] hover:bg-white/90">
            <Link href="/patient/emergency">{t("sosOpenAction")}</Link>
          </Button>
        </section>
      ) : null}

      <Hero
        eyebrow={t("description")}
        title={firstName ? t("greetingName", { greeting, name: firstName }) : greeting}
      >
        <div className="flex flex-col gap-4 rounded-2xl bg-white/12 p-4 ring-1 ring-white/20 backdrop-blur-sm sm:flex-row sm:items-center">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/20"><FocusIcon className="size-6" aria-hidden /></span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-white/80">{t("focusLabel")}</p>
            <p className="text-lg font-semibold text-white">{focus ? focus.title : t("focusNoneTitle")}</p>
            <p className="text-sm text-white/90">{focus ? focus.text : t("focusNoneText")}</p>
          </div>
          <Button asChild size="lg" className="bg-white text-[#0f5f58] shadow-md hover:bg-white/90">
            <Link href={focus?.href ?? "/patient/search"}>
              {focus ? focus.action : t("bookAppointment")} <ChevronRight aria-hidden />
            </Link>
          </Button>
        </div>
      </Hero>

      <nav aria-label={t("quickActions")}>
        <h2 className="sr-only">{t("quickActions")}</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {actions.map(({ href, label, icon: Icon, tone }) => (
            <li key={href}>
              <Link
                href={href}
                className="group flex h-full min-h-14 items-center gap-3 rounded-2xl border border-border/70 bg-card p-3 shadow-[var(--shadow-card)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className={`grid size-11 shrink-0 place-items-center rounded-full ${tone}`}><Icon className="size-5" aria-hidden /></span>
                <span className="min-w-0 text-sm font-semibold text-foreground">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Isano, the patient's health companion: the heart of the app (sessions happen in the mobile app). */}
      <IsanoCard />
      {/* Online check-ups: a doctor by video now (the live screening queue). */}
      <SeeDoctorNow compact />

      {/* SOS stays one tap away, calm unless an SOS is open (then the red banner above leads). */}
      {!openCase ? (
        <section aria-labelledby="sos-title" className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-rose-100 text-rose-600"><Siren className="size-5" aria-hidden /></span>
            <p className="text-sm text-rose-900">
              <span id="sos-title" className="font-semibold">{t("sosCalmTitle")}</span> {t("sosText", { number: emergencyNumber })}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="destructive">
              <Link href="/patient/emergency"><Siren aria-hidden /> {t("sosButton")}</Link>
            </Button>
            <CallEmergencyButton className="bg-card text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100" />
          </div>
        </section>
      ) : null}

      {statsReady ? (
        stats.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-3">{stats}</div>
        ) : (
          <AllCaughtUp title={t("focusNoneTitle")}>{t("allCaughtUpText")}</AllCaughtUp>
        )
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        {isOn("health_readings") ? <div className="lg:col-span-2">
          <Section
            title={t("readingsChartTitle")}
            description={chart ? t("readingsChartHint", { name: chart.name }) : undefined}
            action={
              <Button variant="ghost" size="sm" asChild>
                <Link href="/patient/measurements">{tc("viewAll")} <ChevronRight aria-hidden /></Link>
              </Button>
            }
            className="h-full"
          >
            {chart && chart.points.length >= 2 ? (
              <TrendChart points={chart.points} unit={chart.unit} seriesNames={chart.twoValues ? [tm("systolicShort"), tm("diastolicShort")] : [chart.name]} />
            ) : (
              <Empty icon={Activity} action={<Button asChild variant="outline"><Link href="/patient/measurements">{t("actionReading")}</Link></Button>}>
                {t("readingsChartEmpty")}
              </Empty>
            )}
          </Section>
        </div> : null}
        {isOn("isano_companion") ? <Link
          href="/patient/ai"
          className="ai-gradient group relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl p-5 shadow-[var(--shadow-card)] transition hover:shadow-[var(--shadow-raised)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div>
            <span className="grid size-11 place-items-center rounded-full bg-white/20"><Sparkles className="size-5" aria-hidden /></span>
            <h2 className="mt-3 text-lg font-semibold text-white">{ta("homeCardTitle")}</h2>
            <p className="mt-1 text-sm text-white/90">{ta("homeCardText")}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-white">
            {ta("homeCardAction")} <ChevronRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden />
          </span>
        </Link> : null}
      </div>

      {isOn("health_readings") ? <HealthHighlights /> : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Section
            title={t("nextAppointment")}
            action={
              nextAppt ? (
                <div className="flex items-center gap-2">
                  <StatusBadge value={statusOf(nextAppt)} />
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/patient/appointments">{tc("manage")} <ChevronRight aria-hidden /></Link>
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
                  <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-emerald-50 text-brand-700 ring-1 ring-brand-100">
                    <div className="text-center leading-tight">
                      <p className="text-[11px] font-semibold uppercase">{tile.month}</p>
                      <p className="text-2xl font-semibold">{tile.day}</p>
                    </div>
                  </div>
                  <div className="min-w-0 space-y-1">
                    <p className="text-lg font-semibold text-foreground">{doctorName(nextAppt)}</p>
                    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Stethoscope className="size-4 shrink-0" aria-hidden />
                      {nextAppt.doctor?.specialty || t("generalPractice")}
                    </p>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-muted/60 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Clock className="size-3.5" aria-hidden /> {t("dateAndTime")}</p>
                    <p className="mt-1 text-sm font-medium text-foreground">
                      {weekdayShort(startsAt(nextAppt))}, {formatDate(nextAppt.scheduledDate.slice(0, 10), "medium")} · {nextAppt.scheduledTime?.slice(0, 5)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-muted/60 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                      {nextAppt.appointmentType === "telemedicine" ? <Video className="size-3.5" aria-hidden /> : <MapPin className="size-3.5" aria-hidden />} {t("where")}
                    </p>
                    <p className="mt-1 text-sm font-medium text-foreground">{apptWhere(nextAppt)}</p>
                  </div>
                </div>
                {nextAppt.reason || nextAppt.notes ? (
                  <p className="text-sm text-muted-foreground">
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
              <Empty icon={CalendarClock} action={<Button asChild><Link href="/patient/search">{t("bookAppointment")}</Link></Button>}>
                {t("noUpcoming")}
              </Empty>
            )}
          </Section>
        </div>

        <Section
          title={t("medications")}
          action={<Button variant="ghost" size="sm" asChild><Link href="/patient/file">{tc("viewAll")}</Link></Button>}
        >
          {isLoadingMeds ? (
            <Loading rows={2} />
          ) : medications && medications.length > 0 ? (
            <ul className="space-y-2">
              {medications.map((m) => (
                <li key={m.medicationId} className="flex items-center gap-3 rounded-2xl bg-muted/60 p-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-violet-50 text-violet-600"><Pill className="size-4" aria-hidden /></span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{m.medicationName}</p>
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
        action={<Button variant="ghost" size="sm" asChild><Link href="/patient/appointments">{tc("viewAll")}</Link></Button>}
        flush
      >
        {isLoadingAppts ? (
          <div className="p-5"><Loading /></div>
        ) : recent.length === 0 ? (
          <Empty icon={CalendarClock}>{t("recentEmpty")}</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {recent.map((a) => (
              <li key={a.appointmentId} className="flex items-center gap-3 px-5 py-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-slate-500"><Stethoscope className="size-4" aria-hidden /></span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {doctorName(a)}
                    {a.doctor?.specialty ? <span className="font-normal text-muted-foreground"> · {a.doctor.specialty}</span> : null}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatDate(a.scheduledDate.slice(0, 10), "medium")} · {a.scheduledTime?.slice(0, 5)}</p>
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
