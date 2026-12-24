'use client';

import { useMemo, useRef, useState } from 'react';
import { useT } from '@/i18n/I18nProvider';
import { formatDateTime, formatNumber, monthAndDay } from '@/i18n/format';
import text from '@/i18n/messages/measurements';

// PB05: a small trend chart for one measurement type. One or two series (blood pressure has two),
// one y-axis, a shaded usual range, and a crosshair with a tooltip listing every series at the
// nearest reading. The readings table on the same page is the table view of this chart.
// Colours: categorical slots 1 and 2 of the validated default palette (dataviz skill).

export interface TrendPoint {
  at: string;
  values: number[];
}

interface Props {
  points: TrendPoint[];
  seriesNames: string[];
  unit: string;
  /** Shaded usual range, if known. */
  band?: { min: number; max: number };
}

// Brand teal for the first series, violet for the second (tokens, so both themes work).
const COLORS = ['var(--chart-1)', 'var(--chart-2)'];
const W = 640;
const H = 220;
const PAD = { top: 12, right: 16, bottom: 28, left: 44 };

const fmtDate = (iso: string) => {
  const { day, month } = monthAndDay(iso);
  return `${day} ${month}`;
};
const fmtFull = (iso: string) => formatDateTime(iso);

export default function TrendChart({ points, seriesNames, unit, band }: Props) {
  const t = useT(text);
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const sorted = useMemo(() => [...points].sort((a, b) => a.at.localeCompare(b.at)), [points]);
  const geometry = useMemo(() => {
    const times = sorted.map((p) => new Date(p.at).getTime());
    const all = sorted.flatMap((p) => p.values).concat(band ? [band.min, band.max] : []);
    let lo = Math.min(...all);
    let hi = Math.max(...all);
    const pad = Math.max((hi - lo) * 0.1, 1);
    lo = Math.floor(lo - pad);
    hi = Math.ceil(hi + pad);
    const t0 = Math.min(...times);
    const t1 = Math.max(...times);
    const x = (t: number) => PAD.left + (t1 === t0 ? (W - PAD.left - PAD.right) / 2 : ((t - t0) / (t1 - t0)) * (W - PAD.left - PAD.right));
    const y = (v: number) => PAD.top + (1 - (v - lo) / (hi - lo)) * (H - PAD.top - PAD.bottom);
    const ticks = Array.from({ length: 4 }, (_, i) => Math.round(lo + ((hi - lo) * i) / 3));
    return { times, x, y, ticks };
  }, [sorted, band]);

  if (sorted.length < 2) {
    return <p className="text-sm text-muted-foreground">{t('chartNeedsTwo')}</p>;
  }

  const { times, x, y, ticks } = geometry;
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current!.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    let best = 0;
    times.forEach((time, i) => {
      if (Math.abs(x(time) - px) < Math.abs(x(times[best]) - px)) best = i;
    });
    setHover(best);
  };
  const active = hover === null ? null : sorted[hover];
  const activeX = hover === null ? 0 : x(times[hover]);

  return (
    <figure className="space-y-2">
      {seriesNames.length > 1 ? (
        <figcaption className="flex gap-4 text-xs text-slate-600">
          {seriesNames.map((name, i) => (
            <span key={name} className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 rounded" style={{ background: COLORS[i] }} aria-hidden /> {name}
            </span>
          ))}
        </figcaption>
      ) : null}
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label={t('chartLabel', {
            series: seriesNames.length > 1 ? t('chartSeriesJoin', { a: seriesNames[0], b: seriesNames[1] }) : seriesNames[0] ?? '',
            unit,
          })}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {band ? (
            <rect x={PAD.left} width={W - PAD.left - PAD.right} y={y(band.max)} height={Math.max(y(band.min) - y(band.max), 0)} style={{ fill: 'var(--chart-band)' }} />
          ) : null}
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(tick)} y2={y(tick)} style={{ stroke: 'var(--chart-grid)' }} strokeWidth={1} />
              <text x={PAD.left - 8} y={y(tick)} textAnchor="end" dominantBaseline="middle" fontSize={11} style={{ fill: 'var(--chart-text)' }}>{formatNumber(tick, 1)}</text>
            </g>
          ))}
          <text x={PAD.left} y={H - 8} fontSize={11} style={{ fill: 'var(--chart-text)' }}>{fmtDate(sorted[0].at)}</text>
          <text x={W - PAD.right} y={H - 8} fontSize={11} style={{ fill: 'var(--chart-text)' }} textAnchor="end">{fmtDate(sorted[sorted.length - 1].at)}</text>
          {seriesNames.map((_, s) => (
            <g key={s}>
              <polyline
                fill="none"
                style={{ stroke: COLORS[s] }}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={sorted.map((p, i) => `${x(times[i])},${y(p.values[s])}`).join(' ')}
              />
              {sorted.map((p, i) => (
                <circle key={i} cx={x(times[i])} cy={y(p.values[s])} r={4} style={{ fill: COLORS[s], stroke: 'var(--card)' }} strokeWidth={2} />
              ))}
            </g>
          ))}
          {active ? <line x1={activeX} x2={activeX} y1={PAD.top} y2={H - PAD.bottom} style={{ stroke: 'var(--chart-text)' }} strokeWidth={1} /> : null}
          {/* Wide transparent layer so the whole plot is the hover target. */}
          <rect x={0} y={0} width={W} height={H} fill="transparent" />
        </svg>
        {active ? (
          <div
            className="pointer-events-none absolute top-2 z-10 min-w-36 rounded-lg border border-border bg-white px-3 py-2 text-xs shadow-md"
            style={{ left: `${(activeX / W) * 100}%`, transform: activeX > W / 2 ? 'translateX(calc(-100% - 8px))' : 'translateX(8px)' }}
          >
            <p className="text-slate-500">{fmtFull(active.at)}</p>
            {seriesNames.map((name, s) => (
              <p key={name} className="mt-1 flex items-center gap-2">
                <span className="inline-block h-0.5 w-3 rounded" style={{ background: COLORS[s] }} aria-hidden />
                <strong className="text-slate-900">{active.values[s]}</strong>
                <span className="text-slate-500">{unit}{seriesNames.length > 1 ? ` · ${name}` : ''}</span>
              </p>
            ))}
          </div>
        ) : null}
      </div>
      {band ? <p className="text-xs text-muted-foreground">{t('chartBand', { min: band.min, max: band.max, unit })}</p> : null}
    </figure>
  );
}
