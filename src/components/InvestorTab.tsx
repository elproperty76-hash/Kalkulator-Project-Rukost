import React, { useMemo } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import {
  CoInvestor,
  ComputedModel,
  CurrencyConfig,
  InvestorConfig,
  computeInvestorPayouts,
  fmtDec,
  fmtMoney,
  fmtMoneyCompact,
  fmtPct,
} from '../lib/model';
import { CumulativePayoutChart } from './Charts';

interface InvestorTabProps {
  model: ComputedModel;
  config: InvestorConfig;
  currencyConfig: CurrencyConfig;
  onChangeConfig: (patch: Partial<InvestorConfig>) => void;
  onChangeInvestor: (id: string, patch: Partial<Pick<CoInvestor, 'name' | 'ownershipPct'>>) => void;
  onAddInvestor: () => void;
  onDeleteInvestor: (id: string) => void;
  onNormalizeOwnership: () => void;
}

export function InvestorTab({
  model,
  config,
  currencyConfig,
  onChangeConfig,
  onChangeInvestor,
  onAddInvestor,
  onDeleteInvestor,
  onNormalizeOwnership,
}: InvestorTabProps) {
  const summary = useMemo(() => computeInvestorPayouts(model, config), [model, config]);
  const pctMismatch = Math.abs(summary.totalOwnershipPct - 100) > 0.05;
  const totalPaybackMonths = Math.round(summary.unitPaybackYears * 12);

  return (
    <div className="space-y-6">
      {/* KPI Strip for 1 Unit */}
      <div className="print-card grid grid-cols-1 divide-y divide-[#E5E9EF] rounded-lg border border-[#DDE3EA] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-5 sm:border-b sm:border-[#E5E9EF] lg:border-b-0">
          <div className="text-xs font-medium text-slate-500">Harga Unit Acuan</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-[#0F213B] tabular-nums">
            {fmtMoneyCompact(summary.unitPrice, currencyConfig)}
          </div>
          <div className="mt-1 truncate text-xs text-slate-500">{summary.basisLabel}</div>
        </div>

        <div className="p-5 sm:border-b sm:border-l sm:border-[#E5E9EF] lg:border-b-0 lg:border-l-0">
          <div className="text-xs font-medium text-slate-500">Dividen Bersih / Bulan (Thn 1)</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-[#0F213B] tabular-nums">
            {fmtMoney(summary.monthlyNetRentY1, currencyConfig)}
          </div>
          <div className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
            Net yield {fmtPct(summary.unitYieldNetY1)} · Gross {fmtPct(summary.unitYieldGrossY1)}
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Estimasi ROI Payback (BEP)</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-[#0F213B] tabular-nums">
            {fmtDec(summary.unitPaybackYears)} Tahun
          </div>
          <div className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
            Sekitar {totalPaybackMonths} bulan (eskalasi {config.annualEscalationPct}%/thn)
          </div>
        </div>

        <div className="p-5 sm:border-l sm:border-[#E5E9EF] lg:border-l-0">
          <div className="text-xs font-medium text-slate-500">Kumulatif Payout 5 Tahun</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-[#15803D] tabular-nums">
            {fmtMoneyCompact(summary.fiveYearUnitCumulative, currencyConfig)}
          </div>
          <div className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
            ROI kumulatif {summary.fiveYearUnitRoiPct.toFixed(1)}% dari harga unit
          </div>
        </div>
      </div>

      {/* Co-Investor Ownership Table */}
      <section className="print-card overflow-hidden rounded-lg border border-[#DDE3EA] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDE3EA] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#142033]">
              Distribusi Co-Investor per Unit
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Atur porsi kepemilikan tiap co-investor untuk menghitung modal, dividen bulanan bersih, BEP, dan akumulasi 5 tahun.
            </p>
          </div>
          <button
            type="button"
            onClick={onAddInvestor}
            className="no-print inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#163055] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0F213B]"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Co-Investor
          </button>
        </div>

        {/* Simulation controls bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E9EF] bg-[#F8FAFC] px-5 py-3">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <span>Basis Harga Unit</span>
              <select
                value={String(config.priceBasis)}
                onChange={(e) => {
                  const v = e.target.value;
                  onChangeConfig({ priceBasis: v === 'base' ? 'base' : Number(v) });
                }}
                className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs font-medium text-[#142033] outline-none focus:border-[#163055]"
              >
                <option value="base">Base (Harga Rekomendasi)</option>
                {model.stagesCalc.map((st) => (
                  <option key={st.id} value={String(st.id)}>
                    {st.name} ({fmtMoneyCompact(st.hargaUnit, currencyConfig)})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <span>Kenaikan Sewa / Tahun</span>
              <div className="inline-flex items-center gap-1">
                <input
                  type="number"
                  step="0.5"
                  min="-10"
                  max="25"
                  value={config.annualEscalationPct}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    onChangeConfig({
                      annualEscalationPct: Number.isNaN(v) ? 0 : Math.max(-10, Math.min(25, v)),
                    });
                  }}
                  className="w-16 rounded-md border border-[#D9C36A] bg-[#FFFBEB] px-2 py-1 text-right font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums outline-none focus:border-[#163055]"
                />
                <span className="font-mono text-xs text-slate-500">%</span>
              </div>
            </label>
          </div>

          <span className="text-xs text-slate-500">
            Mata uang aktif:{' '}
            <strong className="font-mono text-[#142033]">{currencyConfig.selected}</strong>
            {' '}(ubah di tab HPP &amp; Harga Jual)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead>
              <tr className="border-b border-[#DDE3EA] bg-[#163055] text-left text-xs font-semibold text-white">
                <th className="min-w-[200px] px-4 py-2.5">Nama Co-Investor</th>
                <th className="w-28 px-4 py-2.5 text-right">Porsi (%)</th>
                <th className="px-4 py-2.5 text-right">Setoran Modal</th>
                <th className="px-4 py-2.5 text-right">Dividen / Bulan</th>
                <th className="px-4 py-2.5 text-right">Dividen / Tahun</th>
                <th className="px-4 py-2.5 text-right">Kumulatif 5 Thn</th>
                <th className="w-28 px-4 py-2.5 text-right">ROI 5 Thn</th>
                <th className="w-28 px-4 py-2.5 text-right">BEP</th>
                <th className="no-print w-12 px-3 py-2.5 text-center" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {summary.rows.map((row) => (
                <tr key={row.id} className="hover:bg-[#FAFBFD]">
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={row.name}
                      aria-label={`Nama investor ${row.name}`}
                      onChange={(e) => onChangeInvestor(row.id, { name: e.target.value })}
                      className="w-full rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-sm font-medium text-[#142033] outline-none focus:border-[#163055]"
                    />
                  </td>
                  <td className="px-4 py-2 text-right">
                    <div className="inline-flex items-center gap-1">
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="100"
                        value={row.ownershipPct}
                        aria-label={`Persentase kepemilikan ${row.name}`}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          onChangeInvestor(row.id, {
                            ownershipPct: Number.isNaN(v) ? 0 : Math.max(0, Math.min(100, v)),
                          });
                        }}
                        className="w-16 rounded border border-[#D9C36A] bg-[#FFFBEB] px-2 py-1 text-right font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums outline-none focus:border-[#163055]"
                      />
                      <span className="font-mono text-xs text-slate-500">%</span>
                    </div>
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-[#142033] tabular-nums">
                    {fmtMoney(row.capitalRequired, currencyConfig)}
                  </td>
                  <td className="px-4 py-2 text-right font-mono font-medium text-[#0F213B] tabular-nums">
                    {fmtMoney(row.monthlyDividendY1, currencyConfig)}
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-slate-600 tabular-nums">
                    {fmtMoney(row.annualDividendY1, currencyConfig)}
                  </td>
                  <td className="px-4 py-2 text-right font-mono font-medium text-[#15803D] tabular-nums">
                    {fmtMoney(row.fiveYearCumulative, currencyConfig)}
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-slate-700 tabular-nums">
                    {row.fiveYearRoiPct.toFixed(1)}%
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-slate-700 tabular-nums">
                    {row.paybackYears > 0 ? `${fmtDec(row.paybackYears)} thn` : '—'}
                  </td>
                  <td className="no-print px-3 py-2 text-center">
                    <button
                      type="button"
                      disabled={summary.rows.length <= 1}
                      onClick={() => onDeleteInvestor(row.id)}
                      aria-label={`Hapus ${row.name}`}
                      title={summary.rows.length <= 1 ? 'Minimal 1 investor' : 'Hapus investor'}
                      className="rounded p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}

              <tr className="border-t-2 border-[#163055] bg-[#E8EEF5] font-semibold text-[#0F213B]">
                <td className="px-4 py-3">TOTAL ALOKASI</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {summary.totalOwnershipPct.toFixed(1)}%
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {fmtMoney(
                    summary.rows.reduce((s, r) => s + r.capitalRequired, 0),
                    currencyConfig,
                  )}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {fmtMoney(
                    summary.rows.reduce((s, r) => s + r.monthlyDividendY1, 0),
                    currencyConfig,
                  )}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {fmtMoney(
                    summary.rows.reduce((s, r) => s + r.annualDividendY1, 0),
                    currencyConfig,
                  )}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {fmtMoney(
                    summary.rows.reduce((s, r) => s + r.fiveYearCumulative, 0),
                    currencyConfig,
                  )}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {summary.fiveYearUnitRoiPct.toFixed(1)}%
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {summary.unitPaybackYears > 0 ? `${fmtDec(summary.unitPaybackYears)} thn` : '—'}
                </td>
                <td className="no-print" />
              </tr>
            </tbody>
          </table>
        </div>

        {pctMismatch && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#FDE68A] bg-[#FFFBEB] px-5 py-3 text-xs text-[#92400E]">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                Total kepemilikan saat ini{' '}
                <strong className="font-mono tabular-nums">
                  {summary.totalOwnershipPct.toFixed(1)}%
                </strong>{' '}
                (seharusnya 100%).
              </span>
            </div>
            <button
              type="button"
              onClick={onNormalizeOwnership}
              className="no-print rounded border border-[#D9C36A] bg-white px-2.5 py-1 text-xs font-semibold text-[#92400E] transition-colors hover:bg-[#FEF3C7]"
            >
              Normalisasi ke 100%
            </button>
          </div>
        )}
      </section>

      {/* 5-Year Projections Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="print-card rounded-lg border border-[#DDE3EA] bg-white p-5">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#142033]">
              Proyeksi Kumulatif Payout 5 Tahun
            </h3>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              Eskalasi {config.annualEscalationPct}% / thn
            </span>
          </div>
          <CumulativePayoutChart summary={summary} currencyConfig={currencyConfig} />
        </section>

        <section className="print-card overflow-hidden rounded-lg border border-[#DDE3EA] bg-white">
          <div className="border-b border-[#DDE3EA] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#142033]">
              Jadwal Arus Kas Sewa Bersih (5 Tahun / Unit)
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#DDE3EA] bg-[#F8FAFC] text-left text-xs font-semibold text-slate-600">
                  <th className="px-4 py-2.5">Periode</th>
                  <th className="px-4 py-2.5 text-right">Net / Bulan</th>
                  <th className="px-4 py-2.5 text-right">Net / Tahun</th>
                  <th className="px-4 py-2.5 text-right">Kumulatif</th>
                  <th className="px-4 py-2.5 text-right">ROI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6]">
                {summary.yearlyUnitTotals.map((yr) => (
                  <tr key={yr.year} className="hover:bg-[#FAFBFD]">
                    <td className="px-4 py-2.5 font-medium text-[#142033]">Tahun {yr.year}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-600 tabular-nums">
                      {fmtMoney(yr.monthlyNetRent, currencyConfig)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-[#142033] tabular-nums">
                      {fmtMoney(yr.annualNetRent, currencyConfig)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-medium text-[#0F213B] tabular-nums">
                      {fmtMoney(yr.cumulativePayout, currencyConfig)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-medium text-[#15803D] tabular-nums">
                      {yr.cumulativeRoiPct.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-[#EEF2F6] bg-[#F8FAFC] px-5 py-3 text-xs text-slate-500">
            Dividen bersih dihitung setelah okupansi dan biaya pengelolaan otomatis dari tab Asumsi &amp; Lahan.
          </div>
        </section>
      </div>
    </div>
  );
}
