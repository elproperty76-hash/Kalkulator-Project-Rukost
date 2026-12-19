import React from 'react';
import {
  ComputedModel,
  ProjectInputs,
  fmtInt,
  fmtRp,
} from '../lib/model';

interface AsumsiTabProps {
  inputs: ProjectInputs;
  model: ComputedModel;
  onChange: (key: keyof ProjectInputs, value: number) => void;
}

interface RowSpec {
  no: number;
  label: string;
  unit: string;
  note: string;
  key?: keyof ProjectInputs;
  type?: 'int' | 'pct';
  calcValue?: (m: ComputedModel) => string;
  section?: string;
}

const ASUMSI_ROWS: RowSpec[] = [
  { no: 1, section: 'Lahan & Akuisisi', key: 'luasLahan', label: 'Luas Lahan Total (SHM)', unit: 'm²', note: 'Total luas tanah yang dibeli', type: 'int' },
  { no: 2, key: 'hargaTanahPerM2', label: 'Harga Beli Tanah per m²', unit: 'Rp / m²', note: 'Harga kesepakatan dengan pemilik lahan', type: 'int' },
  { no: 3, label: 'Total Harga Beli Lahan', unit: 'Rp', note: 'Otomatis: Luas x Harga/m²', calcValue: (m) => fmtRp(m.totalHargaTanah) },
  { no: 4, key: 'bphtbNotarisPct', label: 'Biaya BPHTB, Notaris & AJB Lahan (%)', unit: '%', note: 'Estimasi pajak pembeli & legalitas awal', type: 'pct' },
  { no: 5, key: 'pematanganLahan', label: 'Biaya Pematangan Lahan / Cut & Fill', unit: 'Rp', note: 'Pembersihan, urugan, pagar keliling', type: 'int' },
  { no: 6, key: 'rasioLahanEfektifPct', label: 'Rasio Lahan Efektif (Setelah Fasos/Jalan)', unit: '%', note: 'Umumnya 60%–75% dari luas total', type: 'pct' },
  { no: 7, label: 'Total Luas Kavling Efektif', unit: 'm²', note: 'Otomatis: Luas Total x Rasio Efektif', calcValue: (m) => `${fmtInt(m.totalKavlingEfektif)} m²` },

  { no: 8, section: 'Konstruksi & Perizinan', key: 'totalUnit', label: 'Total Unit Rukost yang Dibangun', unit: 'Unit', note: 'Jumlah kavling/unit rukost yang dijual', type: 'int' },
  { no: 9, key: 'kamarPerUnit', label: 'Jumlah Kamar per Unit Rukost', unit: 'Kamar', note: 'Contoh: bangunan 2 lantai isi 8 kamar', type: 'int' },
  { no: 10, key: 'luasBangunanPerUnit', label: 'Luas Bangunan per Unit Rukost', unit: 'm²', note: 'Luas total bangunan per unit (lantai 1+2)', type: 'int' },
  { no: 11, key: 'biayaKonstruksiPerM2', label: 'Biaya Konstruksi per m²', unit: 'Rp / m²', note: 'Standar bangunan rukost menengah', type: 'int' },
  { no: 12, key: 'biayaFurniturPerKamar', label: 'Biaya Furnitur / Full Furnish per Kamar', unit: 'Rp / Kamar', note: 'Kasur, lemari, meja, AC, water heater', type: 'int' },
  { no: 13, key: 'biayaPerizinanPerUnit', label: 'Biaya Perizinan (PBG & Pecah SHM) / Unit', unit: 'Rp / Unit', note: 'Izin bangunan & pemecahan sertifikat', type: 'int' },

  { no: 14, section: 'Cadangan, Operasional & Target Margin', key: 'contingencyPct', label: 'Dana Cadangan / Contingency (%)', unit: '%', note: 'Antisipasi kenaikan harga material (5%–10%)', type: 'pct' },
  { no: 15, key: 'marketingPct', label: 'Biaya Marketing, Iklan & Komisi (% Omzet)', unit: '%', note: 'Dialokasikan dari estimasi harga jual', type: 'pct' },
  { no: 16, key: 'operasionalProyek', label: 'Biaya Operasional Proyek & Pengawasan', unit: 'Rp', note: 'Gaji pengawas, kantor pemasaran, listrik', type: 'int' },
  { no: 17, key: 'targetMarginPct', label: 'Target Gross Margin Developer (% dari HPP)', unit: '%', note: 'Umumnya 25%–35% dari total biaya', type: 'pct' },

  { no: 18, section: 'Proyeksi Sewa & Daya Tarik Investor', key: 'sewaPerKamarBulan', label: 'Estimasi Harga Sewa per Kamar / Bulan', unit: 'Rp / Bulan', note: 'Hasil survei kompetitor sekitar lokasi', type: 'int' },
  { no: 19, key: 'okupansiPct', label: 'Asumsi Tingkat Keterisian (Okupansi)', unit: '%', note: 'Konservatif 80%–90% per tahun', type: 'pct' },
  { no: 20, key: 'biayaPengelolaanPct', label: 'Biaya Pengelolaan / Auto-Pilot (% Sewa)', unit: '%', note: 'Fee manajemen pengelola kost + listrik umum', type: 'pct' },
];

export function AsumsiTab({ inputs, model, onChange }: AsumsiTabProps) {
  return (
    <section className="print-card overflow-hidden rounded-lg border border-[#DDE3EA] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDE3EA] px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-[#142033]">
            Asumsi Proyek, Lahan &amp; Konstruksi
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Ubah nilai pada sel berlatar krem (font biru). Baris terhitung otomatis langsung memperbarui seluruh tab.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm border border-[#D9C36A] bg-[#FFFBEB]" />
            Input editable
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm border border-[#CBD5E1] bg-[#F2F5F9]" />
            Otomatis
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[740px] text-sm">
          <thead>
            <tr className="border-b border-[#DDE3EA] bg-[#163055] text-left text-xs font-semibold text-white">
              <th className="w-12 px-4 py-2.5 text-center">No</th>
              <th className="px-4 py-2.5">Parameter Asumsi Proyek</th>
              <th className="w-56 px-4 py-2.5 text-right">Nilai Input</th>
              <th className="w-28 px-4 py-2.5">Satuan</th>
              <th className="px-4 py-2.5">Keterangan / Panduan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2F6]">
            {ASUMSI_ROWS.map((row) => {
              const isCalc = Boolean(row.calcValue);
              const val = row.key ? inputs[row.key] : 0;
              const isCurrency = row.unit.startsWith('Rp');

              return (
                <React.Fragment key={row.no}>
                  {row.section && (
                    <tr className="bg-[#F8FAFC]">
                      <td
                        colSpan={5}
                        className="px-4 py-2 text-xs font-semibold text-[#163055]"
                      >
                        {row.section}
                      </td>
                    </tr>
                  )}
                  <tr
                    className={
                      isCalc
                        ? 'bg-[#F2F5F9] font-semibold text-[#0F213B]'
                        : 'hover:bg-[#FAFBFD]'
                    }
                  >
                    <td className="px-4 py-2 text-center font-mono text-xs text-slate-500 tabular-nums">
                      {row.no}
                    </td>
                    <td className="px-4 py-2 text-[#1E293B]">{row.label}</td>
                    <td className="px-4 py-1.5 text-right">
                      {isCalc && row.calcValue ? (
                        <span className="font-mono font-semibold text-[#0F213B] tabular-nums">
                          {row.calcValue(model)}
                        </span>
                      ) : row.key ? (
                        <div className="flex flex-col items-end">
                          <input
                            type="number"
                            step={row.type === 'pct' ? '0.5' : 'any'}
                            min={row.key === 'totalUnit' ? 1 : 0}
                            max={row.key === 'marketingPct' ? 95 : undefined}
                            value={val}
                            aria-label={row.label}
                            onChange={(e) => {
                              let next = parseFloat(e.target.value);
                              if (Number.isNaN(next) || next < 0) next = 0;
                              if (row.key === 'marketingPct' && next >= 95) next = 95;
                              if (row.key === 'totalUnit' && next < 1) next = 1;
                              onChange(row.key!, next);
                            }}
                            className="w-40 rounded-md border border-[#D9C36A] bg-[#FFFBEB] px-2.5 py-1.5 text-right font-mono text-sm font-semibold text-[#1D4ED8] tabular-nums outline-none transition-shadow focus:border-[#163055] focus:ring-2 focus:ring-[#163055]/15"
                          />
                          {isCurrency && val >= 1000 && (
                            <span className="mt-0.5 font-mono text-[10px] font-normal text-slate-400 tabular-nums">
                              {fmtRp(val)}
                            </span>
                          )}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-2 text-xs text-slate-600">{row.unit}</td>
                    <td className="px-4 py-2 text-xs text-slate-500">{row.note}</td>
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
