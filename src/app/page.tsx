'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  CalendarCheck,
  Video,
  Smartphone,
  ShieldCheck,
  HeartHandshake,
  FileHeart,
  Stethoscope,
  UserRound,
  Search,
  CheckCircle2,
  Lock,
  Languages,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { useT, type TFunction } from '@/i18n/I18nProvider';
import site from '@/i18n/messages/site';
import common from '@/i18n/messages/common';

type T = TFunction<typeof site.en>;

// Only on large screens: phones on mobile data do not download the photo.
function AppPreview({ t }: { t: T }) {
  return (
    <div className="relative hidden lg:block">
      <div aria-hidden className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-tr from-brand-200/60 via-sky-100/60 to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-3xl border border-white/60 bg-white/70 shadow-[0_24px_60px_-20px_rgb(15_23_42/0.25)] ring-1 ring-slate-900/5 backdrop-blur">
        <div className="relative aspect-[4/3] min-h-[300px]">
          <Image src="/assets/doctor.jpg" alt={t('previewAlt')} fill loading="lazy" sizes="560px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-slate-900/0 to-transparent" />
          <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
            <span className="size-2 animate-pulse rounded-full bg-emerald-500" aria-hidden /> {t('previewLive')}
          </div>
          <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl bg-white/95 p-3 shadow-lg">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><Video className="size-5" aria-hidden /></span>
              <div>
                <p className="text-sm font-semibold text-slate-900">{t('previewDoctor')}</p>
                <p className="text-xs text-slate-600">{t('previewWhen')}</p>
              </div>
            </div>
            <span className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white">{t('previewJoin')}</span>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-10 -left-8 rounded-2xl border border-border bg-white p-3 shadow-lg">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><CheckCircle2 className="size-5" aria-hidden /></span>
          <div>
            <p className="text-xs text-slate-600">{t('previewPaid')}</p>
            <p className="text-sm font-semibold text-slate-900">{t('previewAmount')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const t = useT(site);
  const tc = useT(common);

  const features = [
    { icon: CalendarCheck, title: t('f1Title'), text: t('f1Text') },
    { icon: Video, title: t('f2Title'), text: t('f2Text') },
    { icon: Smartphone, title: t('f3Title'), text: t('f3Text') },
    { icon: FileHeart, title: t('f4Title'), text: t('f4Text') },
    { icon: HeartHandshake, title: t('f5Title'), text: t('f5Text') },
    { icon: Languages, title: t('f6Title'), text: t('f6Text') },
  ];
  const steps = [
    { icon: Search, title: t('s1Title'), text: t('s1Text') },
    { icon: CalendarCheck, title: t('s2Title'), text: t('s2Text') },
    { icon: Video, title: t('s3Title'), text: t('s3Text') },
  ];
  const audiences = [
    { icon: UserRound, title: t('aPatients'), points: [t('aPatients1'), t('aPatients2'), t('aPatients3'), t('aPatients4')] },
    { icon: HeartHandshake, title: t('aSponsors'), points: [t('aSponsors1'), t('aSponsors2'), t('aSponsors3'), t('aSponsors4')] },
    { icon: Stethoscope, title: t('aDoctors'), points: [t('aDoctors1'), t('aDoctors2'), t('aDoctors3'), t('aDoctors4')] },
  ];
  const stats = [
    [t('statBookingValue'), t('statBooking')],
    ['RWF', t('statPricing')],
    [t('statLanguagesValue'), t('statLanguages')],
  ];

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-white">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[640px] bg-[radial-gradient(900px_420px_at_75%_0%,theme(colors.brand.100/.8),transparent_70%),radial-gradient(700px_380px_at_0%_10%,theme(colors.sky.100/.7),transparent_70%)]" />
      <Header />

      <main id="main" className="relative flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pb-28 lg:pt-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1 text-xs font-medium text-brand-700 shadow-sm">
              <span className="size-1.5 rounded-full bg-brand-500" aria-hidden /> {t('heroBadge')}
            </span>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              {t('heroTitleStart')} <span className="bg-gradient-to-r from-brand-600 to-sky-600 bg-clip-text text-transparent">{t('heroTitleHighlight')}</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">{t('heroText')}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/register">
                  {t('createFreeAccount')} <ArrowRight className="size-4" aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/login">{tc('signIn')}</Link>
              </Button>
            </div>
            <p className="mt-5 text-sm font-medium text-rose-700">{tc('emergencyCall')}</p>
            <dl className="mt-8 grid max-w-md grid-cols-3 gap-6 border-t border-border pt-6">
              {stats.map(([value, label]) => (
                <div key={label}>
                  <dt className="text-xs text-slate-600">{label}</dt>
                  <dd className="mt-1 text-xl font-semibold text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <AppPreview t={t} />
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-20 border-t border-border bg-slate-50/60 py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold text-brand-700">{t('featuresKicker')}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{t('featuresTitle')}</h2>
              <p className="mt-4 text-slate-600">{t('featuresText')}</p>
            </div>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, text }) => (
                <div key={title} className="group rounded-2xl border border-border bg-white p-6 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-raised)]">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition-colors group-hover:bg-brand-600 group-hover:text-white">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold text-brand-700">{t('howKicker')}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{t('howTitle')}</h2>
            </div>
            <ol className="relative mt-14 grid gap-8 md:grid-cols-3">
              <div aria-hidden className="absolute left-[16%] right-[16%] top-6 hidden h-px bg-gradient-to-r from-brand-200 via-brand-300 to-brand-200 md:block" />
              {steps.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="relative text-center">
                  <span className="relative mx-auto grid size-12 place-items-center rounded-2xl bg-primary text-white shadow-lg shadow-brand-600/20">
                    <Icon className="size-5" aria-hidden />
                    <span className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-white text-xs font-semibold text-brand-700 ring-1 ring-brand-200">{i + 1}</span>
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-slate-600">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Audiences */}
        <section id="for-you" className="scroll-mt-20 border-t border-border bg-slate-50/60 py-20 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold text-brand-700">{t('forKicker')}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{t('forTitle')}</h2>
            </div>
            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              {audiences.map(({ icon: Icon, title, points }) => (
                <div key={title} className="rounded-2xl border border-border bg-white p-7 shadow-[var(--shadow-card)]">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="size-5" aria-hidden /></span>
                    <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
                  </div>
                  <ul className="mt-6 space-y-3">
                    {points.map((p) => (
                      <li key={p} className="flex items-start gap-2.5 text-sm text-slate-600">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden /> {p}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-sky-700 px-6 py-14 text-center shadow-xl sm:px-12">
              <div aria-hidden className="absolute -right-20 -top-20 size-72 rounded-full bg-white/10 blur-2xl" />
              <div aria-hidden className="absolute -bottom-24 -left-16 size-72 rounded-full bg-sky-300/20 blur-2xl" />
              <h2 className="relative text-3xl font-semibold tracking-tight text-white sm:text-4xl">{t('ctaTitle')}</h2>
              <p className="relative mx-auto mt-4 max-w-xl text-brand-50">{t('ctaText')}</p>
              <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button asChild size="lg" className="bg-white text-brand-700 hover:bg-brand-50">
                  <Link href="/register">{t('getStarted')} <ArrowRight className="size-4" aria-hidden /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white">
                  <Link href="/login">{t('ctaHaveAccount')}</Link>
                </Button>
              </div>
              <p className="relative mt-6 inline-flex items-center gap-1.5 text-xs text-brand-50"><Lock className="size-3.5" aria-hidden /> {t('ctaSecure')}</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
