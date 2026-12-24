'use client';

import { useState, type ComponentType } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  BookOpenText,
  ChevronRight,
  Database,
  FileText,
  MessageSquareText,
  ShieldOff,
  Siren,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Empty, ErrorState, Hero, Loading, Notice, Section, StatusBadge, errorText } from '@/components/dashboard/common';
import { AiChip } from '@/components/ai/AiChip';
import { AiConsentCard } from '@/components/ai/AiConsent';
import { CallEmergencyButton } from '@/components/emergency/CallEmergency';
import { useEducation, useEducationArticle, useExplainArticle } from '@/hooks/useAiData';
import { useConsents } from '@/hooks/usePatientHealth';
import { useEmergencyNumber } from '@/hooks/useEmergency';
import { useI18n, useT } from '@/i18n/I18nProvider';
import { formatDate } from '@/i18n/format';
import text from '@/i18n/messages/aiHub';
import common from '@/i18n/messages/common';
import type { Explanation } from '@/contracts/generated/patient-support/patient-support.v1';

// "Ask IsanoMed AI": one place that says, in plain words, what the AI really does on IsanoMed and
// leads to it: the AI-assisted intake (section 6.2), simpler explanations of approved health articles
// (PD08/AI08) and the AI summary doctors see. Shows the ai_assistance consent with a switch, and that
// AI does not diagnose; emergencies go to SOS and the emergency number.

type Help = { title: string; text: string; icon: ComponentType<{ className?: string }>; href?: string; action?: string; tone: string };

export default function AskAiPage() {
  const t = useT(text);
  const tc = useT(common);
  const { lang } = useI18n();
  const { number } = useEmergencyNumber();
  const { data: consents } = useConsents();
  const aiOn = consents?.find((c) => c.purpose === 'ai_assistance')?.status === 'granted';
  const { data: library, isLoading, error, refetch } = useEducation();
  const [openId, setOpenId] = useState<string | null>(null);
  const [explanations, setExplanations] = useState<Record<string, Explanation>>({});
  const [showOriginal, setShowOriginal] = useState(false);
  const { data: article, isLoading: articleLoading, error: articleError } = useEducationArticle(openId);
  const explain = useExplainArticle();
  const explanation = openId ? explanations[openId] : undefined;

  const open = (itemId: string) => {
    setOpenId(itemId);
    setShowOriginal(false);
    requestAnimationFrame(() => document.getElementById('article-reader')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const askExplain = async (itemId: string) => {
    open(itemId);
    try {
      const result = await explain.mutateAsync({ itemId, language: lang === 'rw' ? 'rw' : 'en' });
      setExplanations((prev) => ({ ...prev, [itemId]: result }));
    } catch (err) {
      toast.error(errorText(err));
    }
  };

  const helps: Help[] = [
    { title: t('helpConcernTitle'), text: t('helpConcernText'), icon: MessageSquareText, href: '/patient/intake', action: t('helpConcernAction'), tone: 'bg-brand-50 text-brand-700' },
    { title: t('helpExplainTitle'), text: t('helpExplainText'), icon: BookOpenText, href: '#articles', action: t('helpExplainAction'), tone: 'bg-violet-50 text-violet-700' },
    { title: t('helpSummaryTitle'), text: t('helpSummaryText'), icon: Stethoscope, tone: 'bg-sky-50 text-sky-700' },
    { title: t('helpDataTitle'), text: t('helpDataText'), icon: Database, href: '/patient/my-data', action: t('helpDataAction'), tone: 'bg-emerald-50 text-emerald-700' },
  ];

  return (
    <div className="space-y-6">
      <Hero
        tone="ai"
        icon={Sparkles}
        eyebrow={<><Sparkles className="size-3.5" aria-hidden /> {t('eyebrow')}</>}
        title={t('title')}
        description={t('intro')}
        actions={
          <>
            <Button asChild size="lg" className="bg-white text-[#4c1d95] shadow-md hover:bg-white/90">
              <Link href="/patient/intake"><MessageSquareText aria-hidden /> {t('startConcern')}</Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="text-white ring-1 ring-white/40 hover:bg-white/15 hover:text-white">
              <a href="#articles"><BookOpenText aria-hidden /> {t('readArticles')}</a>
            </Button>
          </>
        }
      />

      <AiConsentCard />

      <section aria-labelledby="helps-title" className="space-y-3">
        <h2 id="helps-title" className="text-lg font-semibold text-foreground">{t('helpsTitle')}</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {helps.map(({ title, text: body, icon: Icon, href, action, tone }) => (
            <li key={title} className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-card)]">
              <div className="flex items-center gap-3">
                <span className={`grid size-11 shrink-0 place-items-center rounded-full ${tone}`}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="font-semibold text-foreground">{title}</h3>
              </div>
              <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
              {href && action ? (
                <Link href={href} className="inline-flex min-h-11 items-center gap-1 self-start rounded-full text-sm font-semibold text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {action} <ChevronRight className="size-4" aria-hidden />
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-4 lg:grid-cols-5">
        <section aria-labelledby="limits-title" className="rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-card)] lg:col-span-3">
          <h2 id="limits-title" className="flex items-center gap-2 text-base font-semibold text-foreground">
            <ShieldOff className="size-5 text-slate-500" aria-hidden /> {t('limitsTitle')}
          </h2>
          <ul className="mt-3 grid gap-2 text-sm text-foreground sm:grid-cols-2">
            {[t('limitDiagnose'), t('limitPrescribe'), t('limitDecide'), t('limitEmergency')].map((line) => (
              <li key={line} className="flex items-start gap-2 rounded-xl bg-muted/60 px-3 py-2.5">
                <X className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden /> {line}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="ai-sos-title" className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 lg:col-span-2">
          <div>
            <h2 id="ai-sos-title" className="flex items-center gap-2 text-base font-semibold text-rose-900">
              <Siren className="size-5" aria-hidden /> {t('emergencyTitle')}
            </h2>
            <p className="mt-1 text-sm text-rose-900">{t('emergencyText', { number })}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="destructive"><Link href="/patient/emergency"><Siren aria-hidden /> {t('sendSos')}</Link></Button>
            <CallEmergencyButton className="bg-card text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100" />
          </div>
        </section>
      </div>

      <div id="articles" className="scroll-mt-24">
        <Section title={t('articlesTitle')} description={t('articlesHint')}>
          {isLoading ? (
            <Loading rows={3} />
          ) : error && !library ? (
            <ErrorState error={error} onRetry={() => refetch()} />
          ) : !library?.items.length ? (
            <Empty icon={BookOpenText}>{t('articlesNone')}</Empty>
          ) : (
            <>
              {lang === 'fr' ? <p className="mb-3 text-xs text-muted-foreground">{t('explainLanguageNote')}</p> : null}
              <ul className="grid gap-3 md:grid-cols-2">
                {library.items.map((a) => (
                  <li key={a.itemId} className={`flex flex-col gap-2 rounded-2xl border p-4 transition-colors ${openId === a.itemId ? 'border-primary/40 bg-accent/60' : 'border-border/70 bg-muted/30'}`}>
                    <div className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-brand-600 ring-1 ring-border">
                        <FileText className="size-5" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-foreground" lang={a.language}>{a.title}</h3>
                        <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground" lang={a.language}>{a.summary}</p>
                        {a.draft ? <StatusBadge value="draft" label={t('draftArticle')} className="mt-2" /> : null}
                      </div>
                    </div>
                    <div className="mt-auto flex flex-wrap gap-2 pt-1">
                      <Button size="sm" variant="outline" onClick={() => open(a.itemId)}>{t('read')}</Button>
                      <Button
                        size="sm"
                        className="bg-gradient-to-r from-brand-600 to-violet-600 text-white hover:opacity-95"
                        onClick={() => askExplain(a.itemId)}
                        disabled={!aiOn || (explain.isPending && explain.variables?.itemId === a.itemId)}
                      >
                        <Sparkles aria-hidden />
                        {explain.isPending && explain.variables?.itemId === a.itemId ? t('explaining') : t('explain')}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
              {!aiOn ? <p className="mt-3 text-xs text-muted-foreground">{t('needsConsent')}</p> : null}
            </>
          )}
        </Section>
      </div>

      {openId ? (
        <section id="article-reader" aria-live="polite" className="scroll-mt-24 rounded-2xl border border-border/70 bg-card p-5 shadow-[var(--shadow-card)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-xl font-semibold text-foreground" lang={article?.language}>{article?.title ?? explanation?.title ?? ''}</h2>
              {article ? (
                <p className="mt-1 text-xs text-muted-foreground">{t('reviewedBy', { owner: article.owner, date: formatDate(article.reviewDate, 'medium') })}</p>
              ) : null}
            </div>
            <Button variant="ghost" size="icon" onClick={() => setOpenId(null)} aria-label={t('close')}><X aria-hidden /></Button>
          </div>

          {explain.isPending && explain.variables?.itemId === openId ? (
            <div className="mt-4"><Loading rows={3} label={t('explaining')} /></div>
          ) : explanation?.status === 'ai' && explanation.sentences ? (
            <div className="mt-4 rounded-2xl border border-violet-200 bg-gradient-to-br from-violet-50 to-brand-50 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-foreground">{t('explanationTitle')}</h3>
                <AiChip />
              </div>
              <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-foreground" lang={lang === 'rw' ? 'rw' : 'en'}>
                {explanation.sentences.map((s, i) => (
                  <li key={i} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet-500" aria-hidden />{s}</li>
                ))}
              </ul>
              {explanation.notice ? <p className="mt-3 text-xs text-muted-foreground" lang="en">{explanation.notice}</p> : null}
            </div>
          ) : explanation?.status === 'original' ? (
            <Notice tone="info" className="mt-4">{t('fallbackShown')}</Notice>
          ) : null}

          <p className="mt-4 text-xs text-muted-foreground">{t('notDiagnosis')}</p>

          {articleLoading ? (
            <div className="mt-4"><Loading rows={3} /></div>
          ) : articleError ? (
            <div className="mt-4"><ErrorState error={articleError} /></div>
          ) : article ? (
            explanation?.status === 'ai' ? (
              <div className="mt-4">
                <Button variant="outline" size="sm" onClick={() => setShowOriginal((v) => !v)} aria-expanded={showOriginal}>
                  {showOriginal ? t('hideOriginal') : t('showOriginal')}
                </Button>
                {showOriginal ? <ArticleBody paragraphs={[article.summary, ...article.body]} language={article.language} /> : null}
              </div>
            ) : (
              <ArticleBody paragraphs={[article.summary, ...article.body]} language={article.language} title={t('originalTitle')} />
            )
          ) : null}
          {lang !== 'en' && article && article.language === 'en' ? <p className="mt-3 text-xs text-muted-foreground">{tc('onlyInEnglish')}</p> : null}
        </section>
      ) : null}
    </div>
  );
}

function ArticleBody({ paragraphs, language, title }: { paragraphs: string[]; language: string; title?: string }) {
  return (
    <div className="mt-4 space-y-3">
      {title ? <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h3> : null}
      {paragraphs.map((p, i) => (
        <p key={i} className="text-[15px] leading-relaxed text-foreground" lang={language}>{p}</p>
      ))}
    </div>
  );
}
