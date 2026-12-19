import React, { useState } from 'react';
import {
  ComputedModel,
  CurrencyConfig,
  InvestorPayoutSummary,
  fmtMoney,
  fmtMoneyCompact,
  fmtPct,
  fmtRp,
  fmtRpCompact,
} from '../lib/model';

interface TooltipState {
  visible: boolean;
  x: number;
  y: number;
  title: string;
  detail: string;
}

function ChartTooltip({ tip }: { tip: TooltipState }) {
  if (!tip.visible) return null;
  return (
    <div
      className="pointer-events-none fixed z-50 rounded-md bg-[#0F213B] px-3 py-2 text-xs text-white shadow-lg"
      style={{
        left: Math.min(tip.x + 14, typeof window !== 'undefined' ? window.innerWidth - 240 : tip.x + 14),
        top: Math.max(tip.y - 52, 8),
      }}
    >
      <div className="font-semibold text-[#E8EEF5]">{tip.title}</div>
      <div className="mt-0.5 font-mono tabular-nums text-white">{tip.detail}</div>
    </div>
  );
}

export function CostBreakdownChart({ model }: { model: ComputedModel }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [tip, setTip] = useState<TooltipState>({ visible: false, x: 0, y: 0, title: '', detail: '' });

  const items = [
    { label: 'Operasional & Pengawasan', val: model.cOperasional },
    { label: 'Dana Cadangan (Contingency)', val: model.cContingency },
    { label: 'Perizinan (PBG & SHM)', val: model.cPerizinan },
    { label: 'Furnitur & Interior', val: model.cFurnitur },
    { label: 'Konstruksi Bangunan', val: model.cKonstruksi },
    { label: 'Pematangan Lahan', val: model.cPematangan },
    { label: 'Pajak, Notaris & AJB', val: model.cPajakLahan },
    { label: 'Pembelian Lahan (SHM)', val: model.cLahan },
    { label: 'Marketing & Komisi', val: model.cMarketing },
  ].sort((a, b) => b.val - a.val);

  const maxVal = Math.max(1, ...items.map((i) => i.val));
  const svgW = 580;
  const leftPad = 178;
  const rightPad = 72;
  const topPad = 10;
  const rowH = 30;
  const barH = 16;
  const plotW = svgW - leftPad - rightPad;
  const svgH = topPad + items.length * rowH + 28;

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${svgW} ${svgH}`} className="block h-auto w-full overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const gx = leftPad + plotW * t;
          const gv = maxVal * t;
          const label = t === 0 ? '0' : gv >= 1e9 ? `${(gv / 1e9).toFixed(1)}M` : `${(gv / 1e6).toFixed(0)}Jt`;
          return (
            <g key={t}>
              <line
                x1={gx}
                y1={topPad}
                x2={gx}
                y2={topPad + items.length * rowH}
                stroke="#E5E9EF"
                strokeWidth="1"
              />
              <text
                x={gx}
                y={topPad + items.length * rowH + 16}
                textAnchor="middle"
                fontSize="10"
                fill="#64748B"
                fontFamily="IBM Plex Mono, monospace"
              >
                {label}
              </text>
            </g>
          );
        })}

        {items.map((it, idx) => {
          const y = topPad + idx * rowH;
          const w = Math.max(2, (it.val / maxVal) * plotW);
          const pct = model.totalHPP > 0 ? it.val / model.totalHPP : 0;
          const isActive = hovered === idx;

          return (
            <g
              key={it.label}
              className="cursor-pointer"
              onMouseEnter={() => setHovered(idx)}
              onMouseMove={(e) =>
                setTip({
                  visible: true,
                  x: e.clientX,
                  y: e.clientY,
                  title: it.label,
                  detail: `${fmtRp(it.val)} (${fmtPct(pct)})`,
                })
              }
              onMouseLeave={() => {
                setHovered(null);
                setTip((prev) => ({ ...prev, visible: false }));
              }}
            >
              <rect
                x={0}
                y={y - 4}
                width={svgW}
                height={rowH - 2}
                rx="4"
                fill={isActive ? '#F2F5F9' : 'transparent'}
              />
              <text
                x={leftPad - 10}
                y={y + 12}
                textAnchor="end"
                fontSize="11"
                fontWeight={isActive ? '600' : '400'}
                fill={isActive ? '#0F213B' : '#334155'}
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {it.label}
              </text>
              <rect
                x={leftPad}
                y={y + 1}
                width={w}
                height={barH}
                rx="3"
                fill={isActive ? '#163055' : idx === 0 ? '#1F4170' : '#4A74A8'}
                style={{ transition: 'fill 150ms ease' }}
              />
              <text
                x={leftPad + w + 8}
                y={y + 12}
                fontSize="10.5"
                fontWeight="500"
                fill="#475569"
                fontFamily="IBM Plex Mono, monospace"
              >
                {fmtPct(pct)}
              </text>
            </g>
          );
        })}
      </svg>
      <ChartTooltip tip={tip} />
    </div>
  );
}

export function StagePricingChart({ model }: { model: ComputedModel }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [tip, setTip] = useState<TooltipState>({ visible: false, x: 0, y: 0, title: '', detail: '' });

  const items = model.stagesCalc;
  const basePrice = model.hargaJualRekomendasi;
  const prices = [...items.map((i) => i.hargaUnit), basePrice];
  const minRaw = Math.min(...prices);
  const maxRaw = Math.max(...prices);
  const minP = Math.max(0, Math.floor((minRaw * 0.85) / 50000000) * 50000000);
  const maxP = Math.max(minP + 100000000, Math.ceil((maxRaw * 1.06) / 50000000) * 50000000);

  const svgW = 580;
  const svgH = 298;
  const leftPad = 76;
  const rightPad = 24;
  const topPad = 26;
  const bottomPad = 52;
  const plotW = svgW - leftPad - rightPad;
  const plotH = svgH - topPad - bottomPad;

  const yFor = (val: number) => {
    const ratio = (val - minP) / Math.max(1, maxP - minP);
    return topPad + plotH - ratio * plotH;
  };

  const baseY = yFor(basePrice);
  const colW = plotW / Math.max(1, items.length);
  const barW = Math.min(62, colW * 0.54);

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${svgW} ${svgH}`} className="block h-auto w-full overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const val = minP + (maxP - minP) * t;
          const gy = yFor(val);
          return (
            <g key={t}>
              <line x1={leftPad} y1={gy} x2={leftPad + plotW} y2={gy} stroke="#E5E9EF" strokeWidth="1" />
              <text
                x={leftPad - 10}
                y={gy + 3.5}
                textAnchor="end"
                fontSize="10"
                fill="#64748B"
                fontFamily="IBM Plex Mono, monospace"
              >
                {(val / 1e9).toFixed(2)}M
              </text>
            </g>
          );
        })}

        {/* Reference dashed line for recommended base price */}
        <line
          x1={leftPad}
          y1={baseY}
          x2={leftPad + plotW}
          y2={baseY}
          stroke="#B45309"
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />
        <text
          x={leftPad + plotW}
          y={baseY - 6}
          textAnchor="end"
          fontSize="9.5"
          fontWeight="600"
          fill="#B45309"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Base: {fmtRpCompact(basePrice)}
        </text>

        {items.map((it, idx) => {
          const y = yFor(it.hargaUnit);
          const h = Math.max(4, topPad + plotH - y);
          const x = leftPad + idx * colW + (colW - barW) / 2;
          const cx = x + barW / 2;
          const isActive = hovered === idx;
          const shortName = it.name.split(' (')[0];
          const subName = it.name.includes('(') ? '(' + it.name.split('(')[1] : `${it.jmlUnit} unit`;

          return (
            <g
              key={it.id}
              className="cursor-pointer"
              onMouseEnter={() => setHovered(idx)}
              onMouseMove={(e) =>
                setTip({
                  visible: true,
                  x: e.clientX,
                  y: e.clientY,
                  title: `${it.name} (${it.adjPct >= 0 ? '+' : ''}${it.adjPct}%)`,
                  detail: `${fmtRp(it.hargaUnit)} · Yield ${fmtPct(it.yieldKotor)}`,
                })
              }
              onMouseLeave={() => {
                setHovered(null);
                setTip((prev) => ({ ...prev, visible: false }));
              }}
            >
              <rect
                x={x}
                y={y}
                width={barW}
                height={h}
                rx="4"
                fill={isActive ? '#0F213B' : it.adjPct < 0 ? '#4A74A8' : it.adjPct === 0 ? '#2C558E' : '#163055'}
                style={{ transition: 'fill 150ms ease' }}
              />
              <text
                x={cx}
                y={y - 7}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fill="#0F213B"
                fontFamily="IBM Plex Mono, monospace"
              >
                {(it.hargaUnit / 1e9).toFixed(3)}M
              </text>
              <text
                x={cx}
                y={topPad + plotH + 18}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#1E293B"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {shortName}
              </text>
              <text
                x={cx}
                y={topPad + plotH + 33}
                textAnchor="middle"
                fontSize="9.5"
                fill="#64748B"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                {subName}
              </text>
            </g>
          );
        })}
      </svg>
      <ChartTooltip tip={tip} />
    </div>
  );
}

const INVESTOR_COLORS = ['#163055', '#3B6EA5', '#6E9AC9', '#94B8DB', '#0F766E', '#B45309'];

export function CumulativePayoutChart({
  summary,
  currencyConfig,
}: {
  summary: InvestorPayoutSummary;
  currencyConfig: CurrencyConfig;
}) {
  const [tip, setTip] = useState<TooltipState>({ visible: false, x: 0, y: 0, title: '', detail: '' });

  const years = [1, 2, 3, 4, 5];
  const totalsByYear = years.map((yr) =>
    summary.rows.reduce((s, r) => s + (r.yearly[yr - 1]?.cumulativePayout ?? 0), 0),
  );
  const maxVal = Math.max(1, ...totalsByYear, summary.yearlyUnitTotals[4]?.cumulativePayout ?? 1);

  const svgW = 580;
  const svgH = 290;
  const leftPad = 78;
  const rightPad = 24;
  const topPad = 20;
  const bottomPad = 42;
  const plotW = svgW - leftPad - rightPad;
  const plotH = svgH - topPad - bottomPad;
  const colW = plotW / years.length;
  const barW = Math.min(58, colW * 0.56);

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${svgW} ${svgH}`} className="block h-auto w-full overflow-visible">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const val = maxVal * t;
          const gy = topPad + plotH - plotH * t;
          return (
            <g key={t}>
              <line x1={leftPad} y1={gy} x2={leftPad + plotW} y2={gy} stroke="#E5E9EF" strokeWidth="1" />
              <text
                x={leftPad - 10}
                y={gy + 3.5}
                textAnchor="end"
                fontSize="10"
                fill="#64748B"
                fontFamily="IBM Plex Mono, monospace"
              >
                {t === 0 ? '0' : fmtMoneyCompact(val, currencyConfig)}
              </text>
            </g>
          );
        })}

        {years.map((yr, yi) => {
          const x = leftPad + yi * colW + (colW - barW) / 2;
          const cx = x + barW / 2;
          let currentTop = topPad + plotH;

          return (
            <g key={yr}>
              {summary.rows.map((row, ri) => {
                const segVal = row.yearly[yi]?.cumulativePayout ?? 0;
                const segH = Math.max(0, (segVal / maxVal) * plotH);
                currentTop -= segH;
                const color = INVESTOR_COLORS[ri % INVESTOR_COLORS.length];

                return (
                  <rect
                    key={row.id}
                    x={x}
                    y={currentTop}
                    width={barW}
                    height={Math.max(0, segH)}
                    fill={color}
                    stroke="#FFFFFF"
                    strokeWidth="0.75"
                    className="cursor-pointer transition-opacity hover:opacity-85"
                    onMouseMove={(e) =>
                      setTip({
                        visible: true,
                        x: e.clientX,
                        y: e.clientY,
                        title: `Tahun ${yr} · ${row.name} (${row.ownershipPct}%)`,
                        detail: `Kumulatif ${fmtMoney(segVal, currencyConfig)} (ROI ${(row.yearly[yi]?.cumulativeRoiPct ?? 0).toFixed(1)}%)`,
                      })
                    }
                    onMouseLeave={() => setTip((prev) => ({ ...prev, visible: false }))}
                  />
                );
              })}

              <text
                x={cx}
                y={currentTop - 7}
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill="#0F213B"
                fontFamily="IBM Plex Mono, monospace"
              >
                {fmtMoneyCompact(totalsByYear[yi], currencyConfig)}
              </text>
              <text
                x={cx}
                y={topPad + plotH + 20}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="#334155"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                Tahun {yr}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#EEF2F6] pt-3">
        {summary.rows.map((row, idx) => (
          <div key={row.id} className="inline-flex items-center gap-1.5 text-xs text-slate-600">
            <span
              className="inline-block h-2.5 w-2.5 rounded-[2px]"
              style={{ backgroundColor: INVESTOR_COLORS[idx % INVESTOR_COLORS.length] }}
            />
            <span>{row.name}</span>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {row.ownershipPct}%
            </span>
          </div>
        ))}
      </div>

      <ChartTooltip tip={tip} />
    </div>
  );
}

