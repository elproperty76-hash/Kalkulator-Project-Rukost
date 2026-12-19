import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ComputedModel, TabId, fmtDec, fmtInt, fmtPct, fmtRp, fmtRpCompact } from '../lib/model';
import { CostBreakdownChart, StagePricingChart } from './Charts';

interface DashboardTabProps {
  model: ComputedModel;
  onNavigate: (tab: TabId) => void;
}

export function DashboardTab({ model, onNavigate }: DashboardTabProps) {
  const st = model.actionStats;
  const landHealthy = model.rasioTanahGDV <= 0.3;

  return (
    <div className="space-y-6">
      {/* KPI Strip: single hairline divided strip across full width */}
      <div className="print-card grid grid-cols-1 divide-y divide-[#E5E9EF] rounded-lg border border-[#DDE3EA] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-5 sm:border-b sm:border-[#E5E9EF] lg:border-b-0">
          <div className="text-xs font-medium text-slate-500">Total Biaya Proyek (HPP)</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-[#0F213B] tabular-nums">
            {fmtRpCompact(model.totalHPP)}
          </div>
          <div className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
            {fmtRp(model.totalHPP / model.units)} / unit
          </div>
        </div>

        <div className="p-5 sm:border-b sm:border-l sm:border-[#E5E9EF] lg:border-b-0 lg:border-l-0">
          <div className="text-xs font-medium text-slate-500">Estimasi Total Omzet (GDV)</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-[#0F213B] tabular-nums">
            {fmtRpCompact(model.gdv)}
          </div>
          <div className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
            {fmtInt(model.units)} unit · {fmtRpCompact(model.hargaJualRekomendasi)} / unit
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Laba Kotor Developer</div>
          <div className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-[#0F213B] tabular-nums">
            {fmtRpCompact(model.labaKotor)}
          </div>
          <div className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
            {fmtRp(model.labaKotor / model.units)} / unit
          </div>
        </div>

        <div className="p-5 sm:border-l sm:border-[#E5E9EF] lg:border-l-0">
          <div className="text-xs font-medium text-slate-500">Margin Bersih / Gross Yield</div>
          <div className="mt-1.5 flex items-baseline gap-2 font-mono text-2xl font-semibold tracking-tight tabular-nums">
            <span className="text-[#0F213B]">{fmtPct(model.marginBersihGDV)}</span>
            <span className="text-sm font-normal text-slate-400">/</span>
            <span className={model.grossYield >= 0.08 ? 'text-[#15803D]' : 'text-[#B45309]'}>
              {fmtPct(model.grossYield)}
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Margin % GDV · Net yield{' '}
            <span className="font-mono tabular-nums text-slate-700">{fmtPct(model.netYield)}</span>
          </div>
        </div>
      </div>

      {/* Executive Summary Tables */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="print-card overflow-hidden rounded-lg border border-[#DDE3EA] bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-[#DDE3EA] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#142033]">
              Ringkasan Parametrik &amp; Harga Jual
            </h2>
            <span
              className={`text-xs font-medium whitespace-nowrap ${
                landHealthy ? 'text-[#15803D]' : 'text-[#B91C1C]'
              }`}
            >
              {landHealthy ? 'Rasio Tanah Sehat' : 'Rasio Tanah Tinggi'} ({fmtPct(model.rasioTanahGDV)})
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-[#EEF2F6]">
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-2.5 text-slate-600">Luas Lahan Efektif</td>
                  <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                    {fmtInt(model.totalKavlingEfektif)} m²
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-2.5 text-slate-600">Total Unit Rukost Dijual</td>
                  <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                    {fmtInt(model.units)} Unit
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-2.5 text-slate-600">Jumlah Kamar per Unit</td>
                  <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                    {fmtInt(model.kamar)} Kamar
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-2.5 text-slate-600">Rasio Biaya Tanah / GDV</td>
                  <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                    {fmtPct(model.rasioTanahGDV)}
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-2.5 text-slate-600">HPP Lengkap per Unit</td>
                  <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                    {fmtRp(model.totalHPP / model.units)}
                  </td>
                </tr>
                <tr className="bg-[#F2F5F9]">
                  <td className="px-5 py-2.5 font-semibold text-[#0F213B]">
                    Harga Jual Rekomendasi / Unit
                  </td>
                  <td className="px-5 py-2.5 text-right font-mono font-semibold text-[#0F213B] tabular-nums">
                    {fmtRp(model.hargaJualRekomendasi)}
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-2.5 text-slate-600">Sewa Yield Investor (BEP)</td>
                  <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                    {fmtPct(model.grossYield)} gross · {fmtDec(model.bepTahun)} thn
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="border-t border-[#EEF2F6] px-5 py-3">
            <button
              type="button"
              onClick={() => onNavigate('hpp')}
              className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-[#163055] transition-colors hover:text-[#0F213B] hover:underline"
            >
              Lihat rincian HPP &amp; analisis sensitivitas
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        <section className="print-card overflow-hidden rounded-lg border border-[#DDE3EA] bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-[#DDE3EA] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#142033]">Status Progres Action Plan</h2>
            <span className="font-mono text-xs font-semibold text-[#163055] tabular-nums">
              {fmtDec(st.avgProgress)}% rata-rata
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-[#EEF2F6]">
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-2.5 text-slate-600">Total Aktivitas Proyek</td>
                  <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                    {st.totalActions}
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-2.5 text-slate-600">Selesai</td>
                  <td className="px-5 py-2.5 text-right font-mono font-medium text-[#15803D] tabular-nums">
                    {st.countDone}
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-2.5 text-slate-600">Sedang Berjalan</td>
                  <td className="px-5 py-2.5 text-right font-mono font-medium text-[#B45309] tabular-nums">
                    {st.countProg}
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-2.5 text-slate-600">Belum Mulai</td>
                  <td className="px-5 py-2.5 text-right font-mono font-medium text-slate-600 tabular-nums">
                    {st.countPend}
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-2.5 text-slate-600">Tertunda / Risiko</td>
                  <td
                    className={`px-5 py-2.5 text-right font-mono font-medium tabular-nums ${
                      st.countDelay > 0 ? 'text-[#B91C1C]' : 'text-slate-600'
                    }`}
                  >
                    {st.countDelay}
                  </td>
                </tr>
                <tr className="bg-[#F2F5F9]">
                  <td className="px-5 py-2.5 font-semibold text-[#0F213B]">
                    Progres Keseluruhan
                  </td>
                  <td className="w-44 px-5 py-2.5">
                    <div className="flex items-center justify-end gap-2.5">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#D8E1EC]">
                        <div
                          className="h-full bg-[#163055] transition-all duration-200"
                          style={{ width: `${Math.min(100, Math.max(0, st.avgProgress))}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#0F213B] tabular-nums">
                        {fmtDec(st.avgProgress)}%
                      </span>
                    </div>
                  </td>
                </tr>
                <tr className="hover:bg-[#F8FAFC]">
                  <td className="px-5 py-2.5 text-slate-600">Total Anggaran Action Plan</td>
                  <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                    {fmtRp(st.totalBudget)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="border-t border-[#EEF2F6] px-5 py-3">
            <button
              type="button"
              onClick={() => onNavigate('action')}
              className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-[#163055] transition-colors hover:text-[#0F213B] hover:underline"
            >
              Kelola {st.totalActions} aktivitas &amp; jadwal 18 bulan
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="print-card rounded-lg border border-[#DDE3EA] bg-white p-5">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#142033]">Komposisi Biaya Proyek (Rp)</h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              Total {fmtRpCompact(model.totalHPP)}
            </span>
          </div>
          <CostBreakdownChart model={model} />
        </section>

        <section className="print-card rounded-lg border border-[#DDE3EA] bg-white p-5">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#142033]">
              Harga Jual per Unit per Tahap
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              Ekstra omzet {model.sumStageValue - model.gdv >= 0 ? '+' : ''}
              {fmtRpCompact(model.sumStageValue - model.gdv)}
            </span>
          </div>
          <StagePricingChart model={model} />
        </section>
      </div>

      {/* Concise Guide & Workbook Audit Note */}
      <section className="print-card grid grid-cols-1 gap-6 rounded-lg border border-[#DDE3EA] bg-white p-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="text-sm font-semibold text-[#142033]">Panduan Penggunaan</h2>
          <ol className="mt-2.5 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600">
            <li>
              Sesuaikan parameter proyek pada kolom berlatar krem (font biru) di tab{' '}
              <button
                type="button"
                onClick={() => onNavigate('asumsi')}
                className="font-medium text-[#163055] underline-offset-2 hover:underline"
              >
                Asumsi &amp; Lahan
              </button>{' '}
              dan{' '}
              <button
                type="button"
                onClick={() => onNavigate('skema')}
                className="font-medium text-[#163055] underline-offset-2 hover:underline"
              >
                Skema Harga
              </button>
              .
            </li>
            <li>
              Seluruh komponen HPP, harga jual rekomendasi (pembulatan ke atas jutaan), margin developer, dan yield investor langsung terhitung otomatis.
            </li>
            <li>
              Semua perubahan tersimpan otomatis di browser Anda. Gunakan Export CSV atau Cetak / PDF untuk laporan presentasi.
            </li>
          </ol>
        </div>

        <div className="border-t border-[#E5E9EF] pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <h3 className="text-xs font-semibold text-[#142033]">Perbaikan Rumus Excel Asli</h3>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
            <li>
              <span className="font-medium text-[#142033]">Luas Lahan Efektif (D8):</span> diperbaiki dari referensi harga tanah ke <span className="font-mono tabular-nums">700 m²</span>.
            </li>
            <li>
              <span className="font-medium text-[#142033]">Rasio Tanah / GDV (D11):</span> diperbaiki dari referensi perizinan ke <span className="font-mono tabular-nums">18.9%</span> (nilai default).
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
