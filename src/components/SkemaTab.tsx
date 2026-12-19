import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { ComputedModel, PricingStage, fmtInt, fmtPct, fmtRp } from '../lib/model';
import { StagePricingChart } from './Charts';

interface SkemaTabProps {
  stages: PricingStage[];
  model: ComputedModel;
  onChangeStage: (idx: number, field: 'porsiPct' | 'adjPct', value: number) => void;
}

export function SkemaTab({ stages, model, onChangeStage }: SkemaTabProps) {
  const upside = model.sumStageValue - model.gdv;
  const mismatch = Math.abs(model.sumPorsi - 100) > 0.1 || model.sumStageUnit !== model.units;

  return (
    <div className="space-y-6">
      <section className="print-card overflow-hidden rounded-lg border border-[#DDE3EA] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DDE3EA] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#142033]">
              Skema Kenaikan Harga Bertahap (Price List Strategy)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Sesuaikan Porsi Unit (%) dan Diskon / Kenaikan (%) terhadap harga jual dasar ({fmtRp(model.hargaJualRekomendasi)}).
            </p>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-medium text-slate-500">Selisih vs Base GDV</div>
            <div
              className={`font-mono text-sm font-semibold tabular-nums ${
                upside >= 0 ? 'text-[#15803D]' : 'text-[#B45309]'
              }`}
            >
              {upside >= 0 ? '+' : ''}
              {fmtRp(upside)}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-[#DDE3EA] bg-[#163055] text-left text-xs font-semibold text-white">
                <th className="px-4 py-2.5">Tahap Penjualan</th>
                <th className="w-32 px-4 py-2.5 text-right">Porsi Unit (%)</th>
                <th className="px-4 py-2.5 text-right">Jumlah Unit</th>
                <th className="w-36 px-4 py-2.5 text-right">Diskon / Naik (%)</th>
                <th className="px-4 py-2.5 text-right">Harga Jual / Unit (Rp)</th>
                <th className="px-4 py-2.5 text-right">Total Nilai Tahap (Rp)</th>
                <th className="px-4 py-2.5 text-right">Yield Kotor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {model.stagesCalc.map((st, idx) => {
                const raw = stages[idx];
                return (
                  <tr key={st.id} className="hover:bg-[#FAFBFD]">
                    <td className="px-4 py-2.5 font-medium text-[#142033]">{st.name}</td>
                    <td className="px-4 py-1.5 text-right">
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="100"
                        value={raw.porsiPct}
                        aria-label={`Porsi ${st.name}`}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          onChangeStage(idx, 'porsiPct', Number.isNaN(v) ? 0 : Math.max(0, v));
                        }}
                        className="w-24 rounded-md border border-[#D9C36A] bg-[#FFFBEB] px-2 py-1 text-right font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums outline-none focus:border-[#163055] focus:ring-2 focus:ring-[#163055]/15"
                      />
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-[#142033] tabular-nums">
                      {fmtInt(st.jmlUnit)}
                    </td>
                    <td className="px-4 py-1.5 text-right">
                      <input
                        type="number"
                        step="0.5"
                        value={raw.adjPct}
                        aria-label={`Diskon atau kenaikan ${st.name}`}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          onChangeStage(idx, 'adjPct', Number.isNaN(v) ? 0 : v);
                        }}
                        className="w-24 rounded-md border border-[#D9C36A] bg-[#FFFBEB] px-2 py-1 text-right font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums outline-none focus:border-[#163055] focus:ring-2 focus:ring-[#163055]/15"
                      />
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                      {fmtInt(st.hargaUnit)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-[#142033] tabular-nums">
                      {fmtInt(st.nilaiTahap)}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right font-mono font-medium tabular-nums ${
                        st.yieldKotor >= 0.08 ? 'text-[#15803D]' : 'text-[#B45309]'
                      }`}
                    >
                      {fmtPct(st.yieldKotor)}
                    </td>
                  </tr>
                );
              })}

              <tr className="border-t-2 border-[#163055] bg-[#E8EEF5] font-semibold text-[#0F213B]">
                <td className="px-4 py-3">TOTAL / RATA-RATA</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {model.sumPorsi.toFixed(1)}%
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {fmtInt(model.sumStageUnit)}
                </td>
                <td className="px-4 py-3 text-right text-xs font-normal text-slate-500">—</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {fmtInt(model.avgStagePrice)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {fmtInt(model.sumStageValue)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {fmtPct(model.avgStageYield)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {mismatch && (
          <div className="flex items-center gap-2 border-t border-[#FDE68A] bg-[#FFFBEB] px-5 py-3 text-xs font-medium text-[#92400E]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              Perhatian: Total porsi saat ini{' '}
              <strong className="font-mono tabular-nums">{model.sumPorsi.toFixed(1)}%</strong> (
              <strong className="font-mono tabular-nums">{model.sumStageUnit} unit</strong>) dari
              target 100% ({model.units} unit).
            </span>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="print-card rounded-lg border border-[#DDE3EA] bg-white p-5 lg:col-span-2">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#142033]">
              Perbandingan Harga per Tahap vs Harga Dasar
            </h3>
            <span className="text-xs text-slate-500">
              Pembulatan ke atas per Rp 1.000.000
            </span>
          </div>
          <StagePricingChart model={model} />
        </section>

        <section className="print-card rounded-lg border border-[#DDE3EA] bg-white p-5">
          <h3 className="text-sm font-semibold text-[#142033]">Ringkasan Strategi Penjualan</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-baseline justify-between border-b border-[#EEF2F6] pb-2.5">
              <dt className="text-slate-600">Base GDV (Harga Rekomendasi)</dt>
              <dd className="font-mono font-medium text-[#142033] tabular-nums">
                {fmtRp(model.gdv)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-b border-[#EEF2F6] pb-2.5">
              <dt className="text-slate-600">Total GDV Skema Bertahap</dt>
              <dd className="font-mono font-semibold text-[#0F213B] tabular-nums">
                {fmtRp(model.sumStageValue)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-b border-[#EEF2F6] pb-2.5">
              <dt className="text-slate-600">Harga Rata-rata / Unit</dt>
              <dd className="font-mono font-medium text-[#142033] tabular-nums">
                {fmtRp(model.avgStagePrice)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-b border-[#EEF2F6] pb-2.5">
              <dt className="text-slate-600">Rata-rata Gross Yield</dt>
              <dd className="font-mono font-medium text-[#142033] tabular-nums">
                {fmtPct(model.avgStageYield)}
              </dd>
            </div>
            <div className="pt-1 text-xs leading-relaxed text-slate-500">
              Diskon tahap Pre-Sale membantu membangun arus kas awal untuk konstruksi dan menciptakan urgensi kenaikan harga pada tahap berikutnya.
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
