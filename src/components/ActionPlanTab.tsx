import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import {
  ActionItem,
  ActionStatus,
  ComputedModel,
  PHASES,
  STATUS_OPTIONS,
  fmtDec,
  fmtRp,
} from '../lib/model';
import { AddActionModal } from './Modals';

interface ActionPlanTabProps {
  actions: ActionItem[];
  model: ComputedModel;
  onUpdateAction: (
    idx: number,
    patch: Partial<Pick<ActionItem, 'status' | 'progress' | 'budget' | 'notes'>>,
  ) => void;
  onAddAction: (item: Omit<ActionItem, 'no' | 'isCustom'>) => void;
  onDeleteAction: (idx: number) => void;
}

function getStatusStyles(status: ActionStatus): string {
  switch (status) {
    case 'Selesai':
      return 'border-[#86EFAC] bg-[#F0FDF4] text-[#166534]';
    case 'Berjalan':
      return 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]';
    case 'Tertunda':
      return 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]';
    default:
      return 'border-[#CBD5E1] bg-[#F8FAFC] text-[#475569]';
  }
}

export function ActionPlanTab({
  actions,
  model,
  onUpdateAction,
  onAddAction,
  onDeleteAction,
}: ActionPlanTabProps) {
  const [search, setSearch] = useState('');
  const [phaseFilter, setPhaseFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return actions
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (phaseFilter !== 'ALL' && item.phase !== phaseFilter) return false;
        if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
        if (q) {
          const hay = `${item.activity} ${item.pic} ${item.kpi} ${item.notes} ${item.schedule}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }, [actions, search, phaseFilter, statusFilter]);

  const defaultModalPhase = phaseFilter !== 'ALL' ? phaseFilter : '4. Konstruksi';

  return (
    <div className="space-y-5">
      {/* Phase Progress Overview Strip */}
      <div className="print-card grid grid-cols-2 divide-x divide-y divide-[#E5E9EF] overflow-hidden rounded-lg border border-[#DDE3EA] bg-white sm:grid-cols-3 lg:grid-cols-5 lg:divide-y-0">
        {model.phaseSummaries.map((ps) => {
          const active = phaseFilter === ps.phase;
          return (
            <button
              key={ps.phase}
              type="button"
              onClick={() => setPhaseFilter(active ? 'ALL' : ps.phase)}
              className={`px-4 py-3.5 text-left transition-colors hover:bg-[#F2F5F9] ${
                active ? 'bg-[#E8EEF5]' : 'bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-[#142033]">{ps.phase}</span>
                <span className="font-mono text-[11px] font-medium text-slate-600 tabular-nums">
                  {ps.done}/{ps.count}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                <div
                  className="h-full bg-[#163055] transition-all duration-200"
                  style={{ width: `${Math.min(100, Math.max(0, ps.avgProgress))}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-mono tabular-nums">{fmtDec(ps.avgProgress, 0)}%</span>
                <span className="truncate font-mono tabular-nums">
                  {ps.budget > 0 ? `${(ps.budget / 1e6).toFixed(0)} Jt` : '—'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Action Plan Table Card */}
      <section className="print-card overflow-hidden rounded-lg border border-[#DDE3EA] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DDE3EA] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#142033]">
              Action Plan &amp; Tracker Proyek (18 Bulan)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {model.actionStats.countDone} selesai · {model.actionStats.countProg} berjalan ·{' '}
              {model.actionStats.countPend} belum mulai · Total anggaran{' '}
              <span className="font-mono font-medium text-slate-700 tabular-nums">
                {fmtRp(model.actionStats.totalBudget)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="no-print inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#163055] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0F213B]"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Aktivitas
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E9EF] bg-[#F8FAFC] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari aktivitas, PIC, atau KPI..."
                className="w-60 rounded-md border border-[#CBD5E1] bg-white py-1.5 pl-8 pr-3 text-xs text-[#142033] outline-none focus:border-[#163055] focus:ring-2 focus:ring-[#163055]/15"
              />
            </div>

            <select
              value={phaseFilter}
              onChange={(e) => setPhaseFilter(e.target.value)}
              aria-label="Filter Fase"
              className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#142033] outline-none focus:border-[#163055]"
            >
              <option value="ALL">Semua Fase</option>
              {PHASES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter Status"
              className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#142033] outline-none focus:border-[#163055]"
            >
              <option value="ALL">Semua Status</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            {(search || phaseFilter !== 'ALL' || statusFilter !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setPhaseFilter('ALL');
                  setStatusFilter('ALL');
                }}
                className="text-xs font-medium text-[#163055] hover:underline"
              >
                Reset filter
              </button>
            )}
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {filtered.length} dari {actions.length} item
          </span>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1060px] text-sm">
            <thead>
              <tr className="border-b border-[#DDE3EA] bg-[#163055] text-left text-xs font-semibold text-white">
                <th className="w-11 px-3 py-2.5 text-center">No</th>
                <th className="w-32 px-3 py-2.5">Fase</th>
                <th className="min-w-[230px] px-3 py-2.5">Aktivitas Konkret</th>
                <th className="w-24 px-3 py-2.5">Jadwal</th>
                <th className="w-28 px-3 py-2.5">PIC</th>
                <th className="w-32 px-3 py-2.5 text-right">Budget (Rp)</th>
                <th className="w-40 px-3 py-2.5">KPI / Target</th>
                <th className="w-32 px-3 py-2.5">Status</th>
                <th className="w-24 px-3 py-2.5 text-right">Progres</th>
                <th className="min-w-[150px] px-3 py-2.5">Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F6]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-12 text-center">
                    <div className="text-sm font-medium text-slate-700">
                      Tidak ada aktivitas yang cocok dengan filter saat ini.
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Ubah kata kunci pencarian atau reset filter untuk melihat seluruh tracker proyek.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map(({ item, idx }) => (
                  <tr key={item.no} className="hover:bg-[#FAFBFD]">
                    <td className="px-3 py-2 text-center font-mono text-xs text-slate-500 tabular-nums">
                      {item.no}
                    </td>
                    <td className="px-3 py-2 text-xs font-medium text-[#163055] whitespace-nowrap">
                      {item.phase}
                    </td>
                    <td className="px-3 py-2 text-[13px] leading-snug text-[#1E293B]">
                      {item.activity}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-600 whitespace-nowrap">
                      {item.schedule}
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-600 whitespace-nowrap">
                      {item.pic}
                    </td>
                    <td className="px-3 py-1.5 text-right">
                      <input
                        type="number"
                        step="500000"
                        min="0"
                        value={item.budget}
                        aria-label={`Budget aktivitas ${item.no}`}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          onUpdateAction(idx, { budget: Number.isNaN(v) || v < 0 ? 0 : v });
                        }}
                        className="w-28 rounded border border-[#D9C36A] bg-[#FFFBEB] px-2 py-1 text-right font-mono text-xs font-medium text-[#1D4ED8] tabular-nums outline-none focus:border-[#163055]"
                      />
                    </td>
                    <td className="px-3 py-2 text-xs text-slate-500">{item.kpi}</td>
                    <td className="px-3 py-1.5">
                      <select
                        value={item.status}
                        aria-label={`Status aktivitas ${item.no}`}
                        onChange={(e) => {
                          const next = e.target.value as ActionStatus;
                          const patch: Partial<Pick<ActionItem, 'status' | 'progress'>> = {
                            status: next,
                          };
                          if (next === 'Selesai') patch.progress = 100;
                          else if (next === 'Belum Mulai') patch.progress = 0;
                          onUpdateAction(idx, patch);
                        }}
                        className={`w-full cursor-pointer rounded border px-2 py-1 text-xs font-medium outline-none ${getStatusStyles(item.status)}`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s} className="bg-white text-slate-800">
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-1.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          step="5"
                          value={item.progress}
                          aria-label={`Progres aktivitas ${item.no}`}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            const clamped = Number.isNaN(v) ? 0 : Math.max(0, Math.min(100, v));
                            onUpdateAction(idx, { progress: clamped });
                          }}
                          className="w-14 rounded border border-[#D9C36A] bg-[#FFFBEB] px-1.5 py-1 text-right font-mono text-xs font-medium text-[#1D4ED8] tabular-nums outline-none focus:border-[#163055]"
                        />
                        <span className="font-mono text-xs text-slate-500">%</span>
                      </div>
                    </td>
                    <td className="px-3 py-1.5">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={item.notes}
                          placeholder="Catatan..."
                          aria-label={`Catatan aktivitas ${item.no}`}
                          onChange={(e) => onUpdateAction(idx, { notes: e.target.value })}
                          className="w-full min-w-[110px] rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs text-[#142033] outline-none focus:border-[#163055]"
                        />
                        {item.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteAction(idx)}
                            title="Hapus aktivitas kustom"
                            aria-label={`Hapus aktivitas ${item.no}`}
                            className="no-print shrink-0 rounded p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-[#B91C1C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <AddActionModal
        open={modalOpen}
        defaultPhase={defaultModalPhase}
        onCancel={() => setModalOpen(false)}
        onAdd={(newItem) => {
          onAddAction(newItem);
          setModalOpen(false);
        }}
      />
    </div>
  );
}
