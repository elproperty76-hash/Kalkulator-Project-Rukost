import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ActionItem, ActionStatus, PHASES, STATUS_OPTIONS } from '../lib/model';

interface ConfirmResetModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmResetModal({ open, onCancel, onConfirm }: ConfirmResetModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F213B]/40 p-4 backdrop-blur-[1px]"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
    >
      <div
        className="w-full max-w-md rounded-lg border border-[#DDE3EA] bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="reset-modal-title" className="text-base font-semibold text-[#142033]">
            Kembalikan Data Default?
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup"
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Seluruh perubahan pada Asumsi &amp; Lahan, Skema Harga Bertahap, dan Action Plan akan dikembalikan ke angka awal template Excel.
        </p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="whitespace-nowrap shrink-0 rounded-md border border-[#DDE3EA] bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="whitespace-nowrap shrink-0 rounded-md bg-[#B91C1C] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#991B1B]"
          >
            Reset Default
          </button>
        </div>
      </div>
    </div>
  );
}

interface AddActionModalProps {
  open: boolean;
  defaultPhase: string;
  onCancel: () => void;
  onAdd: (item: Omit<ActionItem, 'no' | 'isCustom'>) => void;
}

export function AddActionModal({ open, defaultPhase, onCancel, onAdd }: AddActionModalProps) {
  const [activity, setActivity] = useState('');
  const [phase, setPhase] = useState(defaultPhase);
  const [schedule, setSchedule] = useState('Bulan 1-18');
  const [pic, setPic] = useState('Tim Proyek');
  const [budget, setBudget] = useState('0');
  const [kpi, setKpi] = useState('');
  const [status, setStatus] = useState<ActionStatus>('Belum Mulai');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open) {
      setActivity('');
      setPhase(defaultPhase);
      setSchedule('Bulan 1-18');
      setPic('Tim Proyek');
      setBudget('0');
      setKpi('');
      setStatus('Belum Mulai');
      setNotes('');
    }
  }, [open, defaultPhase]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity.trim()) return;
    const parsedBudget = Math.max(0, Number(budget) || 0);
    onAdd({
      phase,
      activity: activity.trim(),
      schedule: schedule.trim() || 'Bulan 1-18',
      pic: pic.trim() || 'Tim Proyek',
      budget: parsedBudget,
      kpi: kpi.trim() || 'Target tercapai',
      status,
      progress: status === 'Selesai' ? 100 : status === 'Berjalan' ? 50 : 0,
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F213B]/40 p-4 backdrop-blur-[1px]"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-action-title"
    >
      <div
        className="w-full max-w-lg rounded-lg border border-[#DDE3EA] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DDE3EA] px-6 py-4">
          <h2 id="add-action-title" className="text-base font-semibold text-[#142033]">
            Tambah Aktivitas Action Plan
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup"
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Nama Aktivitas
            </label>
            <input
              type="text"
              required
              autoFocus
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              placeholder="Contoh: Survei vendor furnitur kamar"
              className="w-full rounded-md border border-[#CBD5E1] px-3 py-2 text-sm text-[#142033] outline-none focus:border-[#163055] focus:ring-2 focus:ring-[#163055]/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Fase Proyek</label>
              <select
                value={phase}
                onChange={(e) => setPhase(e.target.value)}
                className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#142033] outline-none focus:border-[#163055]"
              >
                {PHASES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Jadwal</label>
              <input
                type="text"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="Bulan 5-6"
                className="w-full rounded-md border border-[#CBD5E1] px-3 py-2 text-sm text-[#142033] outline-none focus:border-[#163055]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">PIC</label>
              <input
                type="text"
                value={pic}
                onChange={(e) => setPic(e.target.value)}
                className="w-full rounded-md border border-[#CBD5E1] px-3 py-2 text-sm text-[#142033] outline-none focus:border-[#163055]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Budget (Rp)</label>
              <input
                type="number"
                min="0"
                step="500000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full rounded-md border border-[#D9C36A] bg-[#FFFBEB] px-3 py-2 text-right font-mono text-sm font-medium text-[#1D4ED8] tabular-nums outline-none focus:border-[#163055]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">KPI / Target Output</label>
              <input
                type="text"
                value={kpi}
                onChange={(e) => setKpi(e.target.value)}
                placeholder="Contoh: 3 penawaran final"
                className="w-full rounded-md border border-[#CBD5E1] px-3 py-2 text-sm text-[#142033] outline-none focus:border-[#163055]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Status Awal</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ActionStatus)}
                className="w-full rounded-md border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#142033] outline-none focus:border-[#163055]"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Catatan</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Opsional..."
              className="w-full rounded-md border border-[#CBD5E1] px-3 py-2 text-sm text-[#142033] outline-none focus:border-[#163055]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E9EF] pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="whitespace-nowrap shrink-0 rounded-md border border-[#DDE3EA] bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="whitespace-nowrap shrink-0 rounded-md bg-[#163055] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0F213B]"
            >
              Simpan Aktivitas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
