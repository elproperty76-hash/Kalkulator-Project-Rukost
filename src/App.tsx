import React, { useEffect, useMemo, useState } from 'react';
import { Download, Printer, RotateCcw } from 'lucide-react';
import {
  ActionItem,
  AppState,
  CoInvestor,
  CurrencyConfig,
  InvestorConfig,
  ProjectInputs,
  TabId,
  TaxConfig,
  computeModel,
  exportSummaryCSV,
  getDefaultState,
  loadState,
  saveState,
} from './lib/model';
import { DashboardTab } from './components/DashboardTab';
import { AsumsiTab } from './components/AsumsiTab';
import { HppTab } from './components/HppTab';
import { SkemaTab } from './components/SkemaTab';
import { InvestorTab } from './components/InvestorTab';
import { ActionPlanTab } from './components/ActionPlanTab';
import { ConfirmResetModal } from './components/Modals';

const NAV_ITEMS: Array<{ id: TabId; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'asumsi', label: 'Asumsi & Lahan' },
  { id: 'hpp', label: 'HPP & Harga Jual' },
  { id: 'skema', label: 'Skema Harga' },
  { id: 'investor', label: 'Investor Payout' },
  { id: 'action', label: 'Action Plan' },
];

const TAB_DESCRIPTIONS: Record<TabId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Ringkasan Kelayakan Proyek Rukost',
    subtitle: 'Simulasi lahan, RAB konstruksi, HPP, skema harga bertahap, yield investor & tracker 18 bulan.',
  },
  asumsi: {
    title: 'Parameter Asumsi & Lahan',
    subtitle: 'Sesuaikan angka input berwarna krem untuk menghitung ulang seluruh model finansial secara real-time.',
  },
  hpp: {
    title: 'Struktur HPP, Pajak & Konversi Mata Uang',
    subtitle: 'Rincian biaya proyek lengkap, simulasi pajak lokal & PPh badan, serta konversi IDR/USD/SGD.',
  },
  skema: {
    title: 'Strategi Harga Bertahap',
    subtitle: 'Atur porsi unit serta diskon atau kenaikan harga per tahap penjualan untuk mengoptimalkan GDV.',
  },
  investor: {
    title: 'Kalkulator Dividen Co-Investor',
    subtitle: 'Simulasi kepemilikan bersama per unit, dividen sewa bersih bulanan, BEP, dan proyeksi kumulatif 5 tahun.',
  },
  action: {
    title: 'Tracker Pelaksanaan 18 Bulan',
    subtitle: 'Pantau fase lahan, perencanaan, pricing, konstruksi, dan penjualan secara terpadu.',
  },
};

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [resetOpen, setResetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const model = useMemo(() => computeModel(state), [state]);

  const handleInputChange = (key: keyof ProjectInputs, value: number) => {
    setState((prev) => ({
      ...prev,
      inputs: {
        ...prev.inputs,
        [key]: value,
      },
    }));
  };

  const handleStageChange = (idx: number, field: 'porsiPct' | 'adjPct', value: number) => {
    setState((prev) => ({
      ...prev,
      stages: prev.stages.map((st, i) => (i === idx ? { ...st, [field]: value } : st)),
    }));
  };

  const handleUpdateAction = (
    idx: number,
    patch: Partial<Pick<ActionItem, 'status' | 'progress' | 'budget' | 'notes'>>,
  ) => {
    setState((prev) => ({
      ...prev,
      actions: prev.actions.map((a, i) => (i === idx ? { ...a, ...patch } : a)),
    }));
  };

  const handleAddAction = (item: Omit<ActionItem, 'no' | 'isCustom'>) => {
    setState((prev) => {
      const nextNo = prev.actions.reduce((m, a) => Math.max(m, a.no), 0) + 1;
      return {
        ...prev,
        actions: [...prev.actions, { ...item, no: nextNo, isCustom: true }],
      };
    });
    setToast('Aktivitas baru ditambahkan');
  };

  const handleDeleteAction = (idx: number) => {
    setState((prev) => ({
      ...prev,
      actions: prev.actions.filter((_, i) => i !== idx),
    }));
    setToast('Aktivitas dihapus');
  };

  const handleResetConfirm = () => {
    setState(getDefaultState());
    setResetOpen(false);
    setToast('Data dikembalikan ke nilai default Excel');
  };

  const handleExportCSV = () => {
    exportSummaryCSV(state, model);
    setToast('Ringkasan CSV berhasil diunduh');
  };

  const handleTaxChange = (patch: Partial<TaxConfig>) => {
    setState((prev) => ({
      ...prev,
      taxConfig: { ...prev.taxConfig, ...patch },
    }));
  };

  const handleCurrencyChange = (patch: Partial<CurrencyConfig>) => {
    setState((prev) => ({
      ...prev,
      currencyConfig: { ...prev.currencyConfig, ...patch },
    }));
  };

  const handleInvestorConfigChange = (patch: Partial<InvestorConfig>) => {
    setState((prev) => ({
      ...prev,
      investorConfig: { ...prev.investorConfig, ...patch },
    }));
  };

  const handleInvestorChange = (
    id: string,
    patch: Partial<Pick<CoInvestor, 'name' | 'ownershipPct'>>,
  ) => {
    setState((prev) => ({
      ...prev,
      investorConfig: {
        ...prev.investorConfig,
        investors: prev.investorConfig.investors.map((inv) =>
          inv.id === id ? { ...inv, ...patch } : inv,
        ),
      },
    }));
  };

  const handleAddInvestor = () => {
    setState((prev) => {
      const count = prev.investorConfig.investors.length + 1;
      return {
        ...prev,
        investorConfig: {
          ...prev.investorConfig,
          investors: [
            ...prev.investorConfig.investors,
            {
              id: `inv-${Date.now()}`,
              name: `Co-Investor ${count}`,
              ownershipPct: 0,
            },
          ],
        },
      };
    });
    setToast('Co-investor baru ditambahkan');
  };

  const handleDeleteInvestor = (id: string) => {
    setState((prev) => {
      if (prev.investorConfig.investors.length <= 1) return prev;
      return {
        ...prev,
        investorConfig: {
          ...prev.investorConfig,
          investors: prev.investorConfig.investors.filter((inv) => inv.id !== id),
        },
      };
    });
  };

  const handleNormalizeOwnership = () => {
    setState((prev) => {
      const list = prev.investorConfig.investors;
      const sum = list.reduce((s, inv) => s + Math.max(0, inv.ownershipPct), 0);
      const next =
        sum <= 0
          ? list.map((inv, idx) => ({
              ...inv,
              ownershipPct:
                idx === list.length - 1
                  ? Number((100 - Math.floor(100 / list.length) * (list.length - 1)).toFixed(1))
                  : Math.floor(100 / list.length),
            }))
          : list.map((inv, idx) => {
              if (idx === list.length - 1) {
                const prior = list
                  .slice(0, -1)
                  .reduce((s, p) => s + Number(((Math.max(0, p.ownershipPct) / sum) * 100).toFixed(1)), 0);
                return { ...inv, ownershipPct: Number(Math.max(0, 100 - prior).toFixed(1)) };
              }
              return {
                ...inv,
                ownershipPct: Number(((Math.max(0, inv.ownershipPct) / sum) * 100).toFixed(1)),
              };
            });
      return {
        ...prev,
        investorConfig: { ...prev.investorConfig, investors: next },
      };
    });
    setToast('Porsi kepemilikan dinormalisasi ke 100%');
  };

  const meta = TAB_DESCRIPTIONS[activeTab];

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-[#142033]">
      {/* Strict 1-row, 3-zone Top Navigation Bar */}
      <header className="no-print sticky top-0 z-40 border-b border-[#DDE3EA] bg-white">
        <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="whitespace-nowrap shrink-0 text-base font-bold tracking-tight text-[#0F213B]"
          >
            Rukost Kalkulator
          </button>

          {/* Zone 2: 5 Concise Single-Line Nav Tabs */}
          <nav
            className="hidden h-full items-center gap-6 md:flex"
            aria-label="Navigasi utama"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex h-full items-center whitespace-nowrap shrink-0 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#0F213B]'
                      : 'text-slate-500 hover:text-[#142033]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#163055]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#163055] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#0F213B]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Mobile scrollable tab row */}
        <nav
          className="flex gap-1 overflow-x-auto border-t border-[#EEF2F6] px-4 md:hidden"
          aria-label="Navigasi mobile"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`whitespace-nowrap shrink-0 border-b-2 px-3 py-2.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-[#163055] text-[#0F213B]'
                    : 'border-transparent text-slate-500 hover:text-[#142033]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
        {/* Workspace Heading & Secondary Actions */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-[#0F213B] sm:text-2xl">
              {meta.title}
            </h1>
            <p className="mt-1 text-sm text-slate-500">{meta.subtitle}</p>
          </div>

          <div className="no-print flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-[#DDE3EA] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Printer className="h-3.5 w-3.5" />
              Cetak / PDF
            </button>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-[#DDE3EA] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Default
            </button>
          </div>
        </div>

        {/* Active View */}
        {activeTab === 'dashboard' && (
          <DashboardTab model={model} onNavigate={setActiveTab} />
        )}
        {activeTab === 'asumsi' && (
          <AsumsiTab
            inputs={state.inputs}
            model={model}
            onChange={handleInputChange}
          />
        )}
        {activeTab === 'hpp' && (
          <HppTab
            inputs={state.inputs}
            model={model}
            taxConfig={state.taxConfig}
            currencyConfig={state.currencyConfig}
            onChangeTax={handleTaxChange}
            onChangeCurrency={handleCurrencyChange}
          />
        )}
        {activeTab === 'skema' && (
          <SkemaTab
            stages={state.stages}
            model={model}
            onChangeStage={handleStageChange}
          />
        )}
        {activeTab === 'investor' && (
          <InvestorTab
            model={model}
            config={state.investorConfig}
            currencyConfig={state.currencyConfig}
            onChangeConfig={handleInvestorConfigChange}
            onChangeInvestor={handleInvestorChange}
            onAddInvestor={handleAddInvestor}
            onDeleteInvestor={handleDeleteInvestor}
            onNormalizeOwnership={handleNormalizeOwnership}
          />
        )}
        {activeTab === 'action' && (
          <ActionPlanTab
            actions={state.actions}
            model={model}
            onUpdateAction={handleUpdateAction}
            onAddAction={handleAddAction}
            onDeleteAction={handleDeleteAction}
          />
        )}
      </main>

      {/* Modals */}
      <ConfirmResetModal
        open={resetOpen}
        onCancel={() => setResetOpen(false)}
        onConfirm={handleResetConfirm}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 rounded-md bg-[#0F213B] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
