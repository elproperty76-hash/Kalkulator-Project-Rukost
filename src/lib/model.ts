export type TabId = 'dashboard' | 'asumsi' | 'hpp' | 'skema' | 'investor' | 'action';

export type ActionStatus = 'Selesai' | 'Berjalan' | 'Belum Mulai' | 'Tertunda';

export type CurrencyCode = 'IDR' | 'USD' | 'SGD';

export interface ProjectInputs {
  luasLahan: number;
  hargaTanahPerM2: number;
  bphtbNotarisPct: number;
  pematanganLahan: number;
  rasioLahanEfektifPct: number;
  totalUnit: number;
  kamarPerUnit: number;
  luasBangunanPerUnit: number;
  biayaKonstruksiPerM2: number;
  biayaFurniturPerKamar: number;
  biayaPerizinanPerUnit: number;
  contingencyPct: number;
  marketingPct: number;
  operasionalProyek: number;
  targetMarginPct: number;
  sewaPerKamarBulan: number;
  okupansiPct: number;
  biayaPengelolaanPct: number;
}

export interface PricingStage {
  id: number;
  name: string;
  porsiPct: number;
  adjPct: number;
}

export interface ActionItem {
  no: number;
  phase: string;
  activity: string;
  schedule: string;
  pic: string;
  budget: number;
  kpi: string;
  status: ActionStatus;
  progress: number;
  notes: string;
  isCustom?: boolean;
}

export interface CoInvestor {
  id: string;
  name: string;
  ownershipPct: number;
}

export interface InvestorConfig {
  priceBasis: 'base' | number; // 'base' or stage id
  annualEscalationPct: number;
  investors: CoInvestor[];
}

export interface TaxConfig {
  includeLocalPropertyTax: boolean;
  localPropertyTaxPct: number;
  includeCorporateTax: boolean;
  corporateTaxPct: number;
}

export interface CurrencyConfig {
  selected: CurrencyCode;
  usdRate: number; // IDR per 1 USD
  sgdRate: number; // IDR per 1 SGD
  lastUpdated: string | null;
  source: 'default' | 'manual' | 'live';
}

export interface AppState {
  inputs: ProjectInputs;
  stages: PricingStage[];
  actions: ActionItem[];
  investorConfig: InvestorConfig;
  taxConfig: TaxConfig;
  currencyConfig: CurrencyConfig;
}

export const PHASES = [
  '1. Lahan',
  '2. Perencanaan',
  '3. Pricing',
  '4. Konstruksi',
  '5. Penjualan',
] as const;

export const STATUS_OPTIONS: ActionStatus[] = [
  'Selesai',
  'Berjalan',
  'Belum Mulai',
  'Tertunda',
];

export const DEFAULT_INPUTS: ProjectInputs = {
  luasLahan: 1000,
  hargaTanahPerM2: 2000000,
  bphtbNotarisPct: 6.0,
  pematanganLahan: 75000000,
  rasioLahanEfektifPct: 70.0,
  totalUnit: 10,
  kamarPerUnit: 8,
  luasBangunanPerUnit: 120,
  biayaKonstruksiPerM2: 3500000,
  biayaFurniturPerKamar: 8500000,
  biayaPerizinanPerUnit: 12000000,
  contingencyPct: 5.0,
  marketingPct: 7.0,
  operasionalProyek: 150000000,
  targetMarginPct: 30.0,
  sewaPerKamarBulan: 1200000,
  okupansiPct: 85.0,
  biayaPengelolaanPct: 20.0,
};

export const DEFAULT_STAGES: PricingStage[] = [
  { id: 1, name: 'Pre-Sale / Soft Launch', porsiPct: 20.0, adjPct: -5.0 },
  { id: 2, name: 'Tahap 1 (Pondasi & Struktur)', porsiPct: 30.0, adjPct: 0.0 },
  { id: 3, name: 'Tahap 2 (Atap & Finishing)', porsiPct: 30.0, adjPct: 5.0 },
  { id: 4, name: 'Ready Stock (Serah Terima)', porsiPct: 20.0, adjPct: 10.0 },
];

export const DEFAULT_ACTIONS: ActionItem[] = [
  { no: 1, phase: '1. Lahan', activity: 'Survei pasar sewa, okupansi & harga kompetitor (radius 1-2 km)', schedule: 'Bulan 1', pic: 'Business Dev', budget: 2000000, kpi: 'Data min. 5 kompetitor', status: 'Selesai', progress: 100, notes: 'Okupansi area >85%' },
  { no: 2, phase: '1. Lahan', activity: 'Cek legalitas sertifikat (SHM) & zonasi tata ruang (RDTR/KDB/KLB)', schedule: 'Bulan 1', pic: 'Legal', budget: 3000000, kpi: 'Clear & clean di BPN', status: 'Selesai', progress: 100, notes: 'Sesuai peruntukan' },
  { no: 3, phase: '1. Lahan', activity: 'Negosiasi harga tanah & penandatanganan PPJB/AJB lahan', schedule: 'Bulan 2', pic: 'Developer', budget: 0, kpi: 'Harga tanah <= 30% GDV', status: 'Selesai', progress: 100, notes: 'Masuk ke sheet Asumsi' },
  { no: 4, phase: '1. Lahan', activity: 'Pematangan lahan, cut & fill, serta pemagaran keliling', schedule: 'Bulan 2', pic: 'Kontraktor', budget: 75000000, kpi: 'Lahan siap bangun 100%', status: 'Berjalan', progress: 60, notes: 'Progres perataan' },
  { no: 5, phase: '2. Perencanaan', activity: 'Desain arsitektur, MEP & optimasi jumlah kamar per unit', schedule: 'Bulan 2', pic: 'Arsitek', budget: 35000000, kpi: 'Gambar kerja & 3D render', status: 'Selesai', progress: 100, notes: '8 kamar/unit' },
  { no: 6, phase: '2. Perencanaan', activity: 'Penyusunan RAB final & BoQ material + dana cadangan', schedule: 'Bulan 3', pic: 'QS / Sipil', budget: 5000000, kpi: 'RAB disetujui manajemen', status: 'Berjalan', progress: 80, notes: 'Finalisasi interior' },
  { no: 7, phase: '2. Perencanaan', activity: 'Pengurusan izin lingkungan (RT/RW/Desa) & PBG', schedule: 'Bulan 3-4', pic: 'Legal / Admin', budget: 25000000, kpi: 'PBG terbit resmi', status: 'Berjalan', progress: 40, notes: 'Tahap verifikasi dinas' },
  { no: 8, phase: '2. Perencanaan', activity: 'Pengajuan proses pemecahan SHM per kavling/unit', schedule: 'Bulan 4', pic: 'Notaris / Legal', budget: 40000000, kpi: 'Berkas masuk BPN', status: 'Belum Mulai', progress: 0, notes: '' },
  { no: 9, phase: '3. Pricing', activity: 'Hitung HPP, margin developer & validasi yield investor', schedule: 'Bulan 3', pic: 'Keuangan', budget: 0, kpi: 'HPP & harga final siap', status: 'Selesai', progress: 100, notes: 'Cek sheet HPP' },
  { no: 10, phase: '3. Pricing', activity: 'Penyusunan price list bertahap & skema pembayaran', schedule: 'Bulan 3', pic: 'Marketing', budget: 0, kpi: '4 skema harga rilis', status: 'Selesai', progress: 100, notes: 'Cek sheet Skema Harga' },
  { no: 11, phase: '3. Pricing', activity: 'Produksi brosur digital, video 3D, landing page & kalkulator ROI', schedule: 'Bulan 3-4', pic: 'Tim Kreatif', budget: 15000000, kpi: 'Sales kit lengkap', status: 'Berjalan', progress: 70, notes: 'Siap untuk iklan' },
  { no: 12, phase: '4. Konstruksi', activity: 'Penunjukan kontraktor, tanda tangan SPK & jadwal S-Curve', schedule: 'Bulan 4', pic: 'Developer', budget: 0, kpi: 'SPK termin berbasis fisik', status: 'Belum Mulai', progress: 0, notes: '' },
  { no: 13, phase: '4. Konstruksi', activity: 'Pekerjaan pondasi, struktur kolom/balok & lantai', schedule: 'Bulan 5-8', pic: 'Kontraktor', budget: 0, kpi: 'Struktur 100% sesuai mutu', status: 'Belum Mulai', progress: 0, notes: '' },
  { no: 14, phase: '4. Konstruksi', activity: 'Pekerjaan dinding, atap, MEP (listrik/air) & plester-aci', schedule: 'Bulan 9-12', pic: 'Kontraktor', budget: 0, kpi: 'Bangunan tertutup rapat', status: 'Belum Mulai', progress: 0, notes: '' },
  { no: 15, phase: '4. Konstruksi', activity: 'Pekerjaan finishing, keramik, cat & pemasangan furnitur', schedule: 'Bulan 13-15', pic: 'Kontraktor', budget: 0, kpi: 'Unit siap huni & rapi', status: 'Belum Mulai', progress: 0, notes: '' },
  { no: 16, phase: '4. Konstruksi', activity: 'Dokumentasi foto/video progres lapangan berkala (2 mingguan)', schedule: 'Bulan 5-15', pic: 'Tim Kreatif', budget: 5000000, kpi: '20+ konten update', status: 'Belum Mulai', progress: 0, notes: 'Untuk kepercayaan buyer' },
  { no: 17, phase: '5. Penjualan', activity: 'Peluncuran Pre-Sale / Soft Launch ke jaringan & cold leads', schedule: 'Bulan 4-5', pic: 'Tim Sales', budget: 20000000, kpi: 'Sold 20% unit awal', status: 'Belum Mulai', progress: 0, notes: 'Broadcast WA aman' },
  { no: 18, phase: '5. Penjualan', activity: 'Penawaran instansi / seminar pra-purna bakti', schedule: 'Bulan 6-10', pic: 'Business Dev', budget: 15000000, kpi: 'Min. 3 seminar/presentasi', status: 'Belum Mulai', progress: 0, notes: '' },
  { no: 19, phase: '5. Penjualan', activity: 'Event Open House / Survey Lokasi akhir pekan berkala', schedule: 'Bulan 5-16', pic: 'Tim Sales', budget: 15000000, kpi: 'Min. 5 keluarga/minggu', status: 'Belum Mulai', progress: 0, notes: '' },
  { no: 20, phase: '5. Penjualan', activity: 'Proses pelunasan, AJB & serah terima kunci ke pembeli', schedule: 'Bulan 16-18', pic: 'Admin / Legal', budget: 0, kpi: '100% unit serah terima', status: 'Belum Mulai', progress: 0, notes: '' },
];

export const DEFAULT_INVESTOR_CONFIG: InvestorConfig = {
  priceBasis: 'base',
  annualEscalationPct: 3.0,
  investors: [
    { id: 'inv-1', name: 'Investor Utama (Lead)', ownershipPct: 50 },
    { id: 'inv-2', name: 'Co-Investor A', ownershipPct: 30 },
    { id: 'inv-3', name: 'Co-Investor B', ownershipPct: 20 },
  ],
};

export const DEFAULT_TAX_CONFIG: TaxConfig = {
  includeLocalPropertyTax: false,
  localPropertyTaxPct: 2.5,
  includeCorporateTax: false,
  corporateTaxPct: 22.0,
};

export const DEFAULT_CURRENCY_CONFIG: CurrencyConfig = {
  selected: 'IDR',
  usdRate: 16200,
  sgdRate: 12100,
  lastUpdated: null,
  source: 'default',
};

export const STORAGE_KEY = 'rukost_proyek_state_v1';

export function getDefaultState(): AppState {
  return {
    inputs: { ...DEFAULT_INPUTS },
    stages: DEFAULT_STAGES.map((s) => ({ ...s })),
    actions: DEFAULT_ACTIONS.map((a) => ({ ...a })),
    investorConfig: {
      ...DEFAULT_INVESTOR_CONFIG,
      investors: DEFAULT_INVESTOR_CONFIG.investors.map((i) => ({ ...i })),
    },
    taxConfig: { ...DEFAULT_TAX_CONFIG },
    currencyConfig: { ...DEFAULT_CURRENCY_CONFIG },
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const rawInv = parsed.investorConfig;
    const rawTax = parsed.taxConfig;
    const rawCur = parsed.currencyConfig;
    return {
      inputs: { ...DEFAULT_INPUTS, ...(parsed.inputs ?? {}) },
      stages:
        Array.isArray(parsed.stages) && parsed.stages.length > 0
          ? parsed.stages.map((s) => ({ ...s }))
          : DEFAULT_STAGES.map((s) => ({ ...s })),
      actions:
        Array.isArray(parsed.actions) && parsed.actions.length > 0
          ? parsed.actions.map((a) => ({ ...a }))
          : DEFAULT_ACTIONS.map((a) => ({ ...a })),
      investorConfig: {
        priceBasis: rawInv?.priceBasis ?? DEFAULT_INVESTOR_CONFIG.priceBasis,
        annualEscalationPct:
          typeof rawInv?.annualEscalationPct === 'number'
            ? rawInv.annualEscalationPct
            : DEFAULT_INVESTOR_CONFIG.annualEscalationPct,
        investors:
          Array.isArray(rawInv?.investors) && rawInv.investors.length > 0
            ? rawInv.investors.map((i) => ({ ...i }))
            : DEFAULT_INVESTOR_CONFIG.investors.map((i) => ({ ...i })),
      },
      taxConfig: { ...DEFAULT_TAX_CONFIG, ...(rawTax ?? {}) },
      currencyConfig: { ...DEFAULT_CURRENCY_CONFIG, ...(rawCur ?? {}) },
    };
  } catch {
    return getDefaultState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}

export function fmtInt(n: number): string {
  return Math.round(n || 0).toLocaleString('en-US');
}

export function fmtRp(n: number): string {
  return 'Rp ' + fmtInt(n);
}

export function fmtRpCompact(n: number): string {
  const abs = Math.abs(n || 0);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1e9) return `${sign}Rp ${(abs / 1e9).toFixed(2)} M`;
  if (abs >= 1e6) return `${sign}Rp ${(abs / 1e6).toFixed(0)} Jt`;
  return `${sign}Rp ${fmtInt(abs)}`;
}

export function convertFromIDR(amountIDR: number, config: CurrencyConfig): number {
  if (config.selected === 'USD') {
    return amountIDR / Math.max(1, Number(config.usdRate) || 1);
  }
  if (config.selected === 'SGD') {
    return amountIDR / Math.max(1, Number(config.sgdRate) || 1);
  }
  return amountIDR;
}

export function fmtMoney(amountIDR: number, config: CurrencyConfig): string {
  if (config.selected === 'IDR') return fmtRp(amountIDR);
  const val = convertFromIDR(amountIDR, config);
  const symbol = config.selected === 'USD' ? '$' : 'S$';
  const sign = val < 0 ? '-' : '';
  return `${sign}${symbol}${Math.abs(val).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: Math.abs(val) < 1000 ? 2 : 0,
  })}`;
}

export function fmtMoneyCompact(amountIDR: number, config: CurrencyConfig): string {
  if (config.selected === 'IDR') return fmtRpCompact(amountIDR);
  const val = convertFromIDR(amountIDR, config);
  const symbol = config.selected === 'USD' ? '$' : 'S$';
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1e6) return `${sign}${symbol}${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${sign}${symbol}${(abs / 1e3).toFixed(1)}K`;
  return `${sign}${symbol}${abs.toFixed(0)}`;
}

export function fmtPct(ratio: number): string {
  return ((ratio || 0) * 100).toFixed(1) + '%';
}

export function fmtDec(n: number, digits = 1): string {
  return (n || 0).toFixed(digits);
}

export function roundUpMillion(val: number): number {
  if (!Number.isFinite(val) || val <= 0) return 0;
  return Math.ceil((val - 1e-6) / 1000000) * 1000000;
}

export interface CostItem {
  no: number;
  name: string;
  total: number;
  note: string;
}

export interface ComputedStage extends PricingStage {
  jmlUnit: number;
  hargaUnit: number;
  nilaiTahap: number;
  yieldKotor: number;
}

export interface PhaseSummary {
  phase: string;
  count: number;
  done: number;
  avgProgress: number;
  budget: number;
}

export interface ComputedModel {
  units: number;
  kamar: number;
  totalHargaTanah: number;
  totalKavlingEfektif: number;
  costItems: CostItem[];
  cLahan: number;
  cPajakLahan: number;
  cPematangan: number;
  cKonstruksi: number;
  cFurnitur: number;
  cPerizinan: number;
  cContingency: number;
  cOperasional: number;
  subtotalPreMkt: number;
  cMarketing: number;
  totalHPP: number;
  hppDasarPerUnit: number;
  marginTargetRatio: number;
  hargaJualRekomendasi: number;
  gdv: number;
  labaKotor: number;
  marginBersihGDV: number;
  rasioTanahGDV: number;
  sewaKotorTahun: number;
  sewaBersihTahun: number;
  grossYield: number;
  netYield: number;
  bepTahun: number;
  stagesCalc: ComputedStage[];
  sumPorsi: number;
  sumStageUnit: number;
  sumStageValue: number;
  avgStagePrice: number;
  avgStageYield: number;
  phaseSummaries: PhaseSummary[];
  actionStats: {
    totalActions: number;
    countDone: number;
    countProg: number;
    countPend: number;
    countDelay: number;
    avgProgress: number;
    pctDone: number;
    totalBudget: number;
  };
}

export function computeModel(state: AppState): ComputedModel {
  const inp = state.inputs;
  const units = Math.max(1, Number(inp.totalUnit) || 0);
  const kamar = Math.max(0, Number(inp.kamarPerUnit) || 0);

  const totalHargaTanah = (Number(inp.luasLahan) || 0) * (Number(inp.hargaTanahPerM2) || 0);
  const totalKavlingEfektif = (Number(inp.luasLahan) || 0) * ((Number(inp.rasioLahanEfektifPct) || 0) / 100);

  const bphtbRatio = (Number(inp.bphtbNotarisPct) || 0) / 100;
  const contingencyRatio = (Number(inp.contingencyPct) || 0) / 100;
  const mktRatio = Math.min(0.95, Math.max(0, (Number(inp.marketingPct) || 0) / 100));
  const marginTargetRatio = (Number(inp.targetMarginPct) || 0) / 100;

  const cLahan = totalHargaTanah;
  const cPajakLahan = totalHargaTanah * bphtbRatio;
  const cPematangan = Number(inp.pematanganLahan) || 0;
  const cKonstruksi = units * (Number(inp.luasBangunanPerUnit) || 0) * (Number(inp.biayaKonstruksiPerM2) || 0);
  const cFurnitur = units * kamar * (Number(inp.biayaFurniturPerKamar) || 0);
  const cPerizinan = units * (Number(inp.biayaPerizinanPerUnit) || 0);
  const cContingency = (cKonstruksi + cFurnitur) * contingencyRatio;
  const cOperasional = Number(inp.operasionalProyek) || 0;

  const subtotalPreMkt =
    cLahan +
    cPajakLahan +
    cPematangan +
    cKonstruksi +
    cFurnitur +
    cPerizinan +
    cContingency +
    cOperasional;

  const cMarketing = (subtotalPreMkt * (1 + marginTargetRatio)) / (1 - mktRatio) * mktRatio;
  const totalHPP = subtotalPreMkt + cMarketing;

  const hppDasarPerUnit = subtotalPreMkt / units;
  const hargaJualRekomendasi = roundUpMillion((hppDasarPerUnit * (1 + marginTargetRatio)) / (1 - mktRatio));
  const gdv = hargaJualRekomendasi * units;
  const labaKotor = gdv - totalHPP;
  const marginBersihGDV = gdv > 0 ? labaKotor / gdv : 0;
  const rasioTanahGDV = gdv > 0 ? cLahan / gdv : 0;

  const okupansiRatio = (Number(inp.okupansiPct) || 0) / 100;
  const pengelolaRatio = (Number(inp.biayaPengelolaanPct) || 0) / 100;
  const sewaKotorTahun = kamar * (Number(inp.sewaPerKamarBulan) || 0) * 12 * okupansiRatio;
  const sewaBersihTahun = sewaKotorTahun * (1 - pengelolaRatio);
  const grossYield = hargaJualRekomendasi > 0 ? sewaKotorTahun / hargaJualRekomendasi : 0;
  const netYield = hargaJualRekomendasi > 0 ? sewaBersihTahun / hargaJualRekomendasi : 0;
  const bepTahun = sewaBersihTahun > 0 ? hargaJualRekomendasi / sewaBersihTahun : 0;

  const costItems: CostItem[] = [
    { no: 1, name: 'Pembelian Lahan (SHM)', total: cLahan, note: 'Cek agar <= 30% dari GDV' },
    { no: 2, name: 'Pajak, Notaris & AJB Lahan', total: cPajakLahan, note: 'BPHTB & biaya balik nama awal' },
    { no: 3, name: 'Pematangan Lahan / Cut & Fill', total: cPematangan, note: 'Pagar keliling & perataan tanah' },
    { no: 4, name: 'Konstruksi Bangunan Rukost', total: cKonstruksi, note: 'Luas bangunan x biaya/m² x unit' },
    { no: 5, name: 'Furnitur & Interior (Full Furnish)', total: cFurnitur, note: 'Jumlah kamar x harga furnish' },
    { no: 6, name: 'Perizinan (PBG & Pecah SHM)', total: cPerizinan, note: 'Legalitas sampai siap AJB' },
    { no: 7, name: 'Dana Cadangan Konstruksi (Contingency)', total: cContingency, note: 'Cadangan kenaikan material' },
    { no: 8, name: 'Operasional Proyek & Pengawasan', total: cOperasional, note: 'Biaya pengawas & kantor proyek' },
  ];

  let sumPorsi = 0;
  let sumStageUnit = 0;
  let sumStageValue = 0;
  const stagesCalc: ComputedStage[] = state.stages.map((st) => {
    const porsi = Number(st.porsiPct) || 0;
    const adj = Number(st.adjPct) || 0;
    const jmlUnit = Math.round(units * (porsi / 100));
    const hargaUnit = roundUpMillion(hargaJualRekomendasi * (1 + adj / 100));
    const nilaiTahap = jmlUnit * hargaUnit;
    const yieldKotor = hargaUnit > 0 ? sewaKotorTahun / hargaUnit : 0;
    sumPorsi += porsi;
    sumStageUnit += jmlUnit;
    sumStageValue += nilaiTahap;
    return { ...st, jmlUnit, hargaUnit, nilaiTahap, yieldKotor };
  });

  const avgStagePrice = sumStageUnit > 0 ? sumStageValue / sumStageUnit : 0;
  const avgStageYield = avgStagePrice > 0 ? sewaKotorTahun / avgStagePrice : 0;

  const totalActions = state.actions.length;
  const countDone = state.actions.filter((a) => a.status === 'Selesai').length;
  const countProg = state.actions.filter((a) => a.status === 'Berjalan').length;
  const countPend = state.actions.filter((a) => a.status === 'Belum Mulai').length;
  const countDelay = state.actions.filter((a) => a.status === 'Tertunda').length;
  const avgProgress =
    totalActions > 0
      ? state.actions.reduce((s, a) => s + (Number(a.progress) || 0), 0) / totalActions
      : 0;
  const pctDone = totalActions > 0 ? (countDone / totalActions) * 100 : 0;
  const totalBudget = state.actions.reduce((s, a) => s + (Number(a.budget) || 0), 0);

  const phaseSummaries: PhaseSummary[] = PHASES.map((phase) => {
    const list = state.actions.filter((a) => a.phase === phase);
    const count = list.length;
    const done = list.filter((a) => a.status === 'Selesai').length;
    const avg = count > 0 ? list.reduce((s, a) => s + (Number(a.progress) || 0), 0) / count : 0;
    const budget = list.reduce((s, a) => s + (Number(a.budget) || 0), 0);
    return { phase, count, done, avgProgress: avg, budget };
  });

  return {
    units,
    kamar,
    totalHargaTanah,
    totalKavlingEfektif,
    costItems,
    cLahan,
    cPajakLahan,
    cPematangan,
    cKonstruksi,
    cFurnitur,
    cPerizinan,
    cContingency,
    cOperasional,
    subtotalPreMkt,
    cMarketing,
    totalHPP,
    hppDasarPerUnit,
    marginTargetRatio,
    hargaJualRekomendasi,
    gdv,
    labaKotor,
    marginBersihGDV,
    rasioTanahGDV,
    sewaKotorTahun,
    sewaBersihTahun,
    grossYield,
    netYield,
    bepTahun,
    stagesCalc,
    sumPorsi,
    sumStageUnit,
    sumStageValue,
    avgStagePrice,
    avgStageYield,
    phaseSummaries,
    actionStats: {
      totalActions,
      countDone,
      countProg,
      countPend,
      countDelay,
      avgProgress,
      pctDone,
      totalBudget,
    },
  };
}

export interface TaxSummary {
  localPropertyTaxAmount: number;
  profitBeforeCorpTax: number;
  corporateTaxAmount: number;
  totalTaxAmount: number;
  netProfitAfterTax: number;
  netMarginAfterTax: number;
  effectiveTaxRate: number;
}

export function computeTaxSummary(m: ComputedModel, tax: TaxConfig): TaxSummary {
  const localRate = tax.includeLocalPropertyTax ? Math.max(0, Number(tax.localPropertyTaxPct) || 0) / 100 : 0;
  const corpRate = tax.includeCorporateTax ? Math.max(0, Number(tax.corporateTaxPct) || 0) / 100 : 0;

  const localPropertyTaxAmount = m.gdv * localRate;
  const profitBeforeCorpTax = m.labaKotor - localPropertyTaxAmount;
  const corporateTaxAmount = profitBeforeCorpTax > 0 ? profitBeforeCorpTax * corpRate : 0;
  const totalTaxAmount = localPropertyTaxAmount + corporateTaxAmount;
  const netProfitAfterTax = m.labaKotor - totalTaxAmount;
  const netMarginAfterTax = m.gdv > 0 ? netProfitAfterTax / m.gdv : 0;
  const effectiveTaxRate = m.labaKotor > 0 ? totalTaxAmount / m.labaKotor : 0;

  return {
    localPropertyTaxAmount,
    profitBeforeCorpTax,
    corporateTaxAmount,
    totalTaxAmount,
    netProfitAfterTax,
    netMarginAfterTax,
    effectiveTaxRate,
  };
}

export interface InvestorYearlyProjection {
  year: number;
  annualNetRent: number;
  monthlyNetRent: number;
  cumulativePayout: number;
  cumulativeRoiPct: number;
}

export interface InvestorPayoutRow {
  id: string;
  name: string;
  ownershipPct: number;
  capitalRequired: number;
  monthlyDividendY1: number;
  annualDividendY1: number;
  fiveYearCumulative: number;
  fiveYearRoiPct: number;
  paybackYears: number;
  yearly: InvestorYearlyProjection[];
}

export interface InvestorPayoutSummary {
  unitPrice: number;
  basisLabel: string;
  totalOwnershipPct: number;
  annualNetRentY1: number;
  monthlyNetRentY1: number;
  unitYieldNetY1: number;
  unitYieldGrossY1: number;
  unitPaybackYears: number;
  fiveYearUnitCumulative: number;
  fiveYearUnitRoiPct: number;
  yearlyUnitTotals: InvestorYearlyProjection[];
  rows: InvestorPayoutRow[];
}

export function computeInvestorPayouts(
  m: ComputedModel,
  config: InvestorConfig,
): InvestorPayoutSummary {
  const matchedStage =
    typeof config.priceBasis === 'number'
      ? m.stagesCalc.find((s) => s.id === config.priceBasis)
      : undefined;

  const unitPrice = matchedStage ? matchedStage.hargaUnit : m.hargaJualRekomendasi;
  const basisLabel = matchedStage ? matchedStage.name : 'Base (Harga Rekomendasi)';
  const escalation = Math.max(-20, Math.min(30, Number(config.annualEscalationPct) || 0)) / 100;

  const annualNetRentY1 = m.sewaBersihTahun;
  const monthlyNetRentY1 = annualNetRentY1 / 12;
  const unitYieldNetY1 = unitPrice > 0 ? annualNetRentY1 / unitPrice : 0;
  const unitYieldGrossY1 = unitPrice > 0 ? m.sewaKotorTahun / unitPrice : 0;

  const computePaybackWithEscalation = (capital: number, year1Net: number): number => {
    if (capital <= 0 || year1Net <= 0) return 0;
    if (Math.abs(escalation) < 1e-6) return capital / year1Net;
    let remaining = capital;
    for (let yr = 1; yr <= 50; yr++) {
      const cash = year1Net * Math.pow(1 + escalation, yr - 1);
      if (remaining <= cash) {
        return yr - 1 + remaining / cash;
      }
      remaining -= cash;
    }
    return 50;
  };

  const unitPaybackYears = computePaybackWithEscalation(unitPrice, annualNetRentY1);

  const yearlyUnitTotals: InvestorYearlyProjection[] = [];
  let runningUnit = 0;
  for (let yr = 1; yr <= 5; yr++) {
    const annual = annualNetRentY1 * Math.pow(1 + escalation, yr - 1);
    runningUnit += annual;
    yearlyUnitTotals.push({
      year: yr,
      annualNetRent: annual,
      monthlyNetRent: annual / 12,
      cumulativePayout: runningUnit,
      cumulativeRoiPct: unitPrice > 0 ? (runningUnit / unitPrice) * 100 : 0,
    });
  }

  const totalOwnershipPct = config.investors.reduce(
    (s, inv) => s + Math.max(0, Number(inv.ownershipPct) || 0),
    0,
  );

  const rows: InvestorPayoutRow[] = config.investors.map((inv) => {
    const pct = Math.max(0, Number(inv.ownershipPct) || 0);
    const share = pct / 100;
    const capitalRequired = unitPrice * share;
    const annualDividendY1 = annualNetRentY1 * share;
    const monthlyDividendY1 = annualDividendY1 / 12;

    let cum = 0;
    const yearly: InvestorYearlyProjection[] = yearlyUnitTotals.map((u) => {
      const ann = u.annualNetRent * share;
      cum += ann;
      return {
        year: u.year,
        annualNetRent: ann,
        monthlyNetRent: ann / 12,
        cumulativePayout: cum,
        cumulativeRoiPct: capitalRequired > 0 ? (cum / capitalRequired) * 100 : 0,
      };
    });

    return {
      id: inv.id,
      name: inv.name,
      ownershipPct: pct,
      capitalRequired,
      monthlyDividendY1,
      annualDividendY1,
      fiveYearCumulative: cum,
      fiveYearRoiPct: capitalRequired > 0 ? (cum / capitalRequired) * 100 : 0,
      paybackYears: computePaybackWithEscalation(capitalRequired, annualDividendY1),
      yearly,
    };
  });

  return {
    unitPrice,
    basisLabel,
    totalOwnershipPct,
    annualNetRentY1,
    monthlyNetRentY1,
    unitYieldNetY1,
    unitYieldGrossY1,
    unitPaybackYears,
    fiveYearUnitCumulative: runningUnit,
    fiveYearUnitRoiPct: unitPrice > 0 ? (runningUnit / unitPrice) * 100 : 0,
    yearlyUnitTotals,
    rows,
  };
}

export function exportSummaryCSV(state: AppState, m: ComputedModel): void {
  const tax = computeTaxSummary(m, state.taxConfig);
  const inv = computeInvestorPayouts(m, state.investorConfig);
  const lines: Array<[string, string | number]> = [
    ['Metrik', 'Nilai'],
    ['Luas Lahan Total (m2)', state.inputs.luasLahan],
    ['Luas Lahan Efektif (m2)', m.totalKavlingEfektif],
    ['Total Unit Rukost', m.units],
    ['Kamar per Unit', m.kamar],
    ['Total HPP Proyek (Rp)', Math.round(m.totalHPP)],
    ['HPP per Unit (Rp)', Math.round(m.totalHPP / m.units)],
    ['Harga Jual Rekomendasi / Unit (Rp)', m.hargaJualRekomendasi],
    ['Total Estimasi Omzet GDV (Rp)', m.gdv],
    ['Estimasi Laba Kotor Developer (Rp)', Math.round(m.labaKotor)],
    ['Pajak Properti Lokal (Rp)', Math.round(tax.localPropertyTaxAmount)],
    ['PPh Badan (Rp)', Math.round(tax.corporateTaxAmount)],
    ['Laba Bersih Setelah Pajak (Rp)', Math.round(tax.netProfitAfterTax)],
    ['Margin Bersih (% GDV)', fmtPct(m.marginBersihGDV)],
    ['Margin Setelah Pajak (% GDV)', fmtPct(tax.netMarginAfterTax)],
    ['Rasio Tanah / GDV', fmtPct(m.rasioTanahGDV)],
    ['Gross Rental Yield Investor', fmtPct(m.grossYield)],
    ['Net Rental Yield Investor', fmtPct(m.netYield)],
    ['BEP Investor (Tahun)', fmtDec(m.bepTahun)],
    ['Total Nilai Skema Bertahap (Rp)', m.sumStageValue],
    ['Progres Action Plan (%)', fmtDec(m.actionStats.avgProgress) + '%'],
    ['', ''],
    ['Tahap Penjualan', 'Harga per Unit (Rp)'],
    ...m.stagesCalc.map((s): [string, number] => [s.name, s.hargaUnit]),
    ['', ''],
    ['Co-Investor', 'Kepemilikan (%)'],
    ...inv.rows.map((r): [string, string] => [r.name, `${r.ownershipPct}% (${fmtRp(r.monthlyDividendY1)}/bln)`]),
  ];
  const csv = lines
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'ringkasan-proyek-rukost.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
