import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  ComputedModel,
  CurrencyCode,
  CurrencyConfig,
  ProjectInputs,
  TaxConfig,
  computeTaxSummary,
  fmtDec,
  fmtMoney,
  fmtPct,
} from '../lib/model';

interface HppTabProps {
  inputs: ProjectInputs;
  model: ComputedModel;
  taxConfig: TaxConfig;
  currencyConfig: CurrencyConfig;
  onChangeTax: (patch: Partial<TaxConfig>) => void;
  onChangeCurrency: (patch: Partial<CurrencyConfig>) => void;
}

const CURRENCIES: CurrencyCode[] = ['IDR', 'USD', 'SGD'];

export function HppTab({
  inputs,
  model,
  taxConfig,
  currencyConfig,
  onChangeTax,
  onChangeCurrency,
}: HppTabProps) {
  const [fetchingRates, setFetchingRates] = useState(false);
  const [fxError, setFxError] = useState<string | null>(null);

  const tax = useMemo(() => computeTaxSummary(model, taxConfig), [model, taxConfig]);
  const landHealthy = model.rasioTanahGDV <= 0.3;
  const yieldStatus =
    model.grossYield >= 0.08
      ? { label: 'Menarik', cls: 'text-[#15803D]' }
      : model.grossYield >= 0.06
      ? { label: 'Moderat', cls: 'text-[#B45309]' }
      : { label: 'Rendah', cls: 'text-[#B91C1C]' };

  const occDeltas = [-10, 0, 10];
  const rentDeltas = [-10, 0, 10];

  const handleFetchLiveRates = async () => {
    setFetchingRates(true);
    setFxError(null);
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        result?: string;
        rates?: Record<string, number>;
      };
      const idrPerUsd = data?.rates?.IDR;
      const sgdPerUsd = data?.rates?.SGD;
      if (!idrPerUsd || !sgdPerUsd) throw new Error('Format kurs tidak lengkap');

      onChangeCurrency({
        usdRate: Math.round(idrPerUsd),
        sgdRate: Math.round(idrPerUsd / sgdPerUsd),
        lastUpdated: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        source: 'live',
      });
    } catch {
      setFxError('Kurs live tidak dapat dijangkau saat ini. Gunakan input kurs manual.');
    } finally {
      setFetchingRates(false);
    }
  };

  const rateSourceLabel =
    currencyConfig.source === 'live' && currencyConfig.lastUpdated
      ? `Kurs live (${currencyConfig.lastUpdated})`
      : currencyConfig.source === 'manual'
      ? 'Kurs manual'
      : 'Kurs referensi awal';

  return (
    <div className="space-y-6">
      {/* Tax & Currency Simulator Bar */}
      <section className="print-card grid grid-cols-1 divide-y divide-[#DDE3EA] overflow-hidden rounded-lg border border-[#DDE3EA] bg-white lg:grid-cols-2 lg:divide-x lg:divide-y-0">
        {/* Tax Controls */}
        <div className="p-5">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#142033]">Simulator Pajak Proyek</h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              Total pajak: {fmtMoney(tax.totalTaxAmount, currencyConfig)}
            </span>
          </div>

          <div className="mt-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={taxConfig.includeLocalPropertyTax}
                  onChange={(e) => onChangeTax({ includeLocalPropertyTax: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 accent-[#163055]"
                />
                <span>Pajak Properti Lokal (% dari GDV)</span>
              </label>
              <div className="inline-flex items-center gap-1.5">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="40"
                  value={taxConfig.localPropertyTaxPct}
                  aria-label="Tarif Pajak Properti Lokal"
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    onChangeTax({
                      localPropertyTaxPct: Number.isNaN(v) ? 0 : Math.max(0, Math.min(40, v)),
                    });
                  }}
                  className="w-16 rounded border border-[#D9C36A] bg-[#FFFBEB] px-2 py-1 text-right font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums outline-none focus:border-[#163055]"
                />
                <span className="font-mono text-xs text-slate-500">%</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={taxConfig.includeCorporateTax}
                  onChange={(e) => onChangeTax({ includeCorporateTax: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 accent-[#163055]"
                />
                <span>Potongan PPh Badan (% dari laba)</span>
              </label>
              <div className="inline-flex items-center gap-1.5">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="50"
                  value={taxConfig.corporateTaxPct}
                  aria-label="Tarif PPh Badan"
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    onChangeTax({
                      corporateTaxPct: Number.isNaN(v) ? 0 : Math.max(0, Math.min(50, v)),
                    });
                  }}
                  className="w-16 rounded border border-[#D9C36A] bg-[#FFFBEB] px-2 py-1 text-right font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums outline-none focus:border-[#163055]"
                />
                <span className="font-mono text-xs text-slate-500">%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Currency Conversion Controls */}
        <div className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#142033]">Konversi Mata Uang</h2>
              <p className="mt-0.5 text-[11px] text-slate-500">{rateSourceLabel}</p>
            </div>
            <div className="no-print flex items-center gap-2">
              <div className="flex items-center rounded-md border border-[#DDE3EA] bg-[#F4F6F8] p-0.5">
                {CURRENCIES.map((code) => {
                  const active = currencyConfig.selected === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onChangeCurrency({ selected: code })}
                      className={`whitespace-nowrap shrink-0 rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-white text-[#0F213B] shadow-xs'
                          : 'text-slate-500 hover:text-[#142033]'
                      }`}
                    >
                      {code}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={fetchingRates}
                onClick={handleFetchLiveRates}
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-[#DDE3EA] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw className={`h-3 w-3 ${fetchingRates ? 'animate-spin' : ''}`} />
                Kurs Live
              </button>
            </div>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-medium">1 USD =</span>
              <div className="inline-flex items-center gap-1">
                <span className="font-mono text-slate-400">Rp</span>
                <input
                  type="number"
                  step="50"
                  min="1"
                  value={currencyConfig.usdRate}
                  aria-label="Kurs IDR per 1 USD"
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    onChangeCurrency({
                      usdRate: Number.isNaN(v) || v < 1 ? 1 : v,
                      source: 'manual',
                    });
                  }}
                  className="w-24 rounded border border-[#D9C36A] bg-[#FFFBEB] px-2 py-1 text-right font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums outline-none focus:border-[#163055]"
                />
              </div>
            </label>

            <label className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-medium">1 SGD =</span>
              <div className="inline-flex items-center gap-1">
                <span className="font-mono text-slate-400">Rp</span>
                <input
                  type="number"
                  step="50"
                  min="1"
                  value={currencyConfig.sgdRate}
                  aria-label="Kurs IDR per 1 SGD"
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    onChangeCurrency({
                      sgdRate: Number.isNaN(v) || v < 1 ? 1 : v,
                      source: 'manual',
                    });
                  }}
                  className="w-24 rounded border border-[#D9C36A] bg-[#FFFBEB] px-2 py-1 text-right font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums outline-none focus:border-[#163055]"
                />
              </div>
            </label>
          </div>

          {fxError && (
            <p className="mt-2 text-xs text-[#B45309]">{fxError}</p>
          )}
        </div>
      </section>

      {/* A. Rincian Biaya Proyek */}
      <section className="print-card overflow-hidden rounded-lg border border-[#DDE3EA] bg-white">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DDE3EA] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#142033]">
              A. Rincian Biaya Proyek (HPP)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Dihitung otomatis dari tab Asumsi &amp; Lahan · Ditampilkan dalam{' '}
              <strong className="font-mono text-[#142033]">{currencyConfig.selected}</strong>.
            </p>
          </div>
          <span className="text-xs text-slate-500">Target rasio lahan &le; 30% GDV</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-sm">
            <thead>
              <tr className="border-b border-[#DDE3EA] bg-[#163055] text-left text-xs font-semibold text-white">
                <th className="w-12 px-4 py-2.5 text-center">No</th>
                <th className="px-4 py-2.5">Komponen Biaya / Perhitungan</th>
                <th className="px-4 py-2.5 text-right">
                  Total Proyek ({currencyConfig.selected})
                </th>
                <th className="px-4 py-2.5 text-right">
                  Per Unit ({currencyConfig.selected})
                </th>
                <th className="w-36 px-4 py-2.5 text-right">Porsi HPP</th>
                <th className="px-4 py-2.5">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {model.costItems.map((item) => {
                const share = model.totalHPP > 0 ? item.total / model.totalHPP : 0;
                return (
                  <tr key={item.no} className="hover:bg-[#FAFBFD]">
                    <td className="px-4 py-2.5 text-center font-mono text-xs text-slate-500 tabular-nums">
                      {item.no}
                    </td>
                    <td className="px-4 py-2.5 text-[#1E293B]">{item.name}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-[#142033] tabular-nums">
                      {fmtMoney(item.total, currencyConfig)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-600 tabular-nums">
                      {fmtMoney(item.total / model.units, currencyConfig)}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center justify-end gap-2">
                        <div className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-[#E5E9EF] sm:block">
                          <div
                            className="h-full bg-[#2C558E]"
                            style={{ width: `${Math.min(100, share * 100)}%` }}
                          />
                        </div>
                        <span className="w-11 text-right font-mono text-xs text-slate-700 tabular-nums">
                          {fmtPct(share)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-500">{item.note}</td>
                  </tr>
                );
              })}

              <tr className="bg-[#F2F5F9] font-medium text-[#0F213B]">
                <td className="px-4 py-2.5 text-center font-mono text-xs tabular-nums">9</td>
                <td className="px-4 py-2.5">Subtotal Biaya Sebelum Marketing</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                  {fmtMoney(model.subtotalPreMkt, currencyConfig)}
                </td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                  {fmtMoney(model.subtotalPreMkt / model.units, currencyConfig)}
                </td>
                <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums">
                  {model.totalHPP > 0 ? fmtPct(model.subtotalPreMkt / model.totalHPP) : '0.0%'}
                </td>
                <td className="px-4 py-2.5 text-xs font-normal text-slate-500">
                  Modal dasar lahan + bangunan + izin + ops
                </td>
              </tr>

              <tr className="hover:bg-[#FAFBFD]">
                <td className="px-4 py-2.5 text-center font-mono text-xs text-slate-500 tabular-nums">
                  10
                </td>
                <td className="px-4 py-2.5 text-[#1E293B]">
                  Alokasi Marketing &amp; Komisi Penjualan
                </td>
                <td className="px-4 py-2.5 text-right font-mono text-[#142033] tabular-nums">
                  {fmtMoney(model.cMarketing, currencyConfig)}
                </td>
                <td className="px-4 py-2.5 text-right font-mono text-slate-600 tabular-nums">
                  {fmtMoney(model.cMarketing / model.units, currencyConfig)}
                </td>
                <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-700 tabular-nums">
                  {model.totalHPP > 0 ? fmtPct(model.cMarketing / model.totalHPP) : '0.0%'}
                </td>
                <td className="px-4 py-2.5 text-xs text-slate-500">
                  Di-gross up tanpa circular reference
                </td>
              </tr>

              <tr className="border-t-2 border-[#163055] bg-[#E8EEF5] font-semibold text-[#0F213B]">
                <td className="px-4 py-3" />
                <td className="px-4 py-3">TOTAL HPP (BIAYA PROYEK LENGKAP)</td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {fmtMoney(model.totalHPP, currencyConfig)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {fmtMoney(model.totalHPP / model.units, currencyConfig)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">100.0%</td>
                <td className="px-4 py-3 text-xs font-normal text-slate-600">
                  Modal penuh sebelum laba
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* B & C Side by Side */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="print-card overflow-hidden rounded-lg border border-[#DDE3EA] bg-white">
          <div className="border-b border-[#DDE3EA] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#142033]">
              B. Harga Jual, Pajak &amp; Laba Developer ({currencyConfig.selected})
            </h2>
          </div>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-[#EEF2F6]">
              <tr>
                <td className="px-5 py-2.5 text-slate-600">
                  HPP Dasar per Unit (Sebelum Marketing)
                </td>
                <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                  {fmtMoney(model.hppDasarPerUnit, currencyConfig)}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-2.5 text-slate-600">Target Margin Developer</td>
                <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                  {fmtPct(model.marginTargetRatio)}
                </td>
              </tr>
              <tr className="bg-[#F2F5F9]">
                <td className="px-5 py-2.5 font-semibold text-[#0F213B]">
                  Harga Jual Rekomendasi / Unit (Gross)
                </td>
                <td className="px-5 py-2.5 text-right font-mono font-semibold text-[#0F213B] tabular-nums">
                  {fmtMoney(model.hargaJualRekomendasi, currencyConfig)}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-2.5 text-slate-600">Rasio Harga Tanah terhadap GDV</td>
                <td className="px-5 py-2.5 text-right font-mono font-semibold tabular-nums">
                  <span className={landHealthy ? 'text-[#15803D]' : 'text-[#B91C1C]'}>
                    {fmtPct(model.rasioTanahGDV)} ({landHealthy ? 'Sehat' : 'Tinggi'})
                  </span>
                </td>
              </tr>
              <tr>
                <td className="px-5 py-2.5 text-slate-600">Total Estimasi Omzet (GDV)</td>
                <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                  {fmtMoney(model.gdv, currencyConfig)}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-2.5 font-medium text-[#0F213B]">
                  Laba Kotor (Sebelum Pajak)
                </td>
                <td className="px-5 py-2.5 text-right font-mono font-medium text-[#0F213B] tabular-nums">
                  {fmtMoney(model.labaKotor, currencyConfig)}
                </td>
              </tr>
              {taxConfig.includeLocalPropertyTax && (
                <tr className="text-[#92400E]">
                  <td className="px-5 py-2 text-xs">
                    (-) Pajak Properti Lokal ({taxConfig.localPropertyTaxPct}% GDV)
                  </td>
                  <td className="px-5 py-2 text-right font-mono text-xs tabular-nums">
                    -{fmtMoney(tax.localPropertyTaxAmount, currencyConfig)}
                  </td>
                </tr>
              )}
              {taxConfig.includeCorporateTax && (
                <tr className="text-[#92400E]">
                  <td className="px-5 py-2 text-xs">
                    (-) PPh Badan ({taxConfig.corporateTaxPct}% laba kena pajak)
                  </td>
                  <td className="px-5 py-2 text-right font-mono text-xs tabular-nums">
                    -{fmtMoney(tax.corporateTaxAmount, currencyConfig)}
                  </td>
                </tr>
              )}
              <tr className="border-t border-[#CBD5E1] bg-[#E8EEF5]">
                <td className="px-5 py-2.5 font-semibold text-[#0F213B]">
                  {taxConfig.includeLocalPropertyTax || taxConfig.includeCorporateTax
                    ? 'Laba Bersih Setelah Pajak'
                    : 'Estimasi Laba Bersih Proyek'}
                </td>
                <td className="px-5 py-2.5 text-right font-mono font-semibold text-[#0F213B] tabular-nums">
                  {fmtMoney(tax.netProfitAfterTax, currencyConfig)}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-2.5 text-slate-600">Margin Bersih (% dari GDV)</td>
                <td className="px-5 py-2.5 text-right font-mono font-semibold text-[#142033] tabular-nums">
                  {fmtPct(tax.netMarginAfterTax)}
                  {tax.totalTaxAmount > 0 && (
                    <span className="ml-2 text-xs font-normal text-slate-500">
                      (pra-pajak {fmtPct(model.marginBersihGDV)})
                    </span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="print-card overflow-hidden rounded-lg border border-[#DDE3EA] bg-white">
          <div className="border-b border-[#DDE3EA] px-5 py-3.5">
            <h2 className="text-sm font-semibold text-[#142033]">
              C. Validasi Daya Tarik Investor ({currencyConfig.selected})
            </h2>
          </div>
          <table className="w-full text-sm">
            <tbody className="divide-y divide-[#EEF2F6]">
              <tr>
                <td className="px-5 py-2.5 text-slate-600">
                  Pendapatan Sewa Kotor / Unit / Tahun
                </td>
                <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                  {fmtMoney(model.sewaKotorTahun, currencyConfig)}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-2.5 text-slate-600">
                  Pendapatan Sewa Bersih (Net) / Tahun
                </td>
                <td className="px-5 py-2.5 text-right font-mono font-medium text-[#142033] tabular-nums">
                  {fmtMoney(model.sewaBersihTahun, currencyConfig)}
                </td>
              </tr>
              <tr className="bg-[#F2F5F9]">
                <td className="px-5 py-2.5 font-semibold text-[#0F213B]">
                  Gross Rental Yield Investor / Tahun
                </td>
                <td className={`px-5 py-2.5 text-right font-mono font-semibold tabular-nums ${yieldStatus.cls}`}>
                  {fmtPct(model.grossYield)} ({yieldStatus.label})
                </td>
              </tr>
              <tr className="bg-[#F2F5F9]">
                <td className="px-5 py-2.5 font-semibold text-[#0F213B]">
                  Net Rental Yield Investor / Tahun
                </td>
                <td className="px-5 py-2.5 text-right font-mono font-semibold text-[#0F213B] tabular-nums">
                  {fmtPct(model.netYield)}
                </td>
              </tr>
              <tr>
                <td className="px-5 py-2.5 text-slate-600">
                  Estimasi Balik Modal (BEP) Investor
                </td>
                <td className="px-5 py-2.5 text-right font-mono font-semibold text-[#142033] tabular-nums">
                  {fmtDec(model.bepTahun)} Tahun
                </td>
              </tr>
            </tbody>
          </table>

          {/* Sensitivity Matrix */}
          <div className="border-t border-[#DDE3EA] px-5 py-4">
            <h3 className="text-xs font-semibold text-[#142033]">
              Sensitivitas Gross Yield (Sewa vs Okupansi)
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Pada harga jual rekomendasi {fmtMoney(model.hargaJualRekomendasi, currencyConfig)} / unit.
            </p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#DDE3EA] text-slate-500">
                    <th className="py-1.5 pr-3 text-left font-medium">Sewa \ Okupansi</th>
                    {occDeltas.map((od) => {
                      const occ = Math.min(100, Math.max(0, inputs.okupansiPct + od));
                      return (
                        <th key={od} className="px-2 py-1.5 text-right font-mono font-medium tabular-nums">
                          {occ.toFixed(0)}%
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2F6]">
                  {rentDeltas.map((rd) => {
                    const rent = Math.max(0, inputs.sewaPerKamarBulan * (1 + rd / 100));
                    return (
                      <tr key={rd}>
                        <td className="py-1.5 pr-3 font-mono text-slate-600 tabular-nums">
                          {fmtMoney(rent, currencyConfig)}
                        </td>
                        {occDeltas.map((od) => {
                          const occ = Math.min(100, Math.max(0, inputs.okupansiPct + od)) / 100;
                          const gross = model.kamar * rent * 12 * occ;
                          const gy = model.hargaJualRekomendasi > 0 ? gross / model.hargaJualRekomendasi : 0;
                          const isBase = rd === 0 && od === 0;
                          return (
                            <td
                              key={od}
                              className={`px-2 py-1.5 text-right font-mono tabular-nums ${
                                isBase
                                  ? 'bg-[#E8EEF5] font-semibold text-[#0F213B]'
                                  : gy >= 0.08
                                  ? 'text-[#15803D]'
                                  : 'text-slate-700'
                              }`}
                            >
                              {fmtPct(gy)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
