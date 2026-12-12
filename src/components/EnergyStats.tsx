import React from 'react';
import type { UserStats, Task } from '../types/todo';
import { sound } from '../utils/audio';
import { Zap, Flame, Clock, ShieldAlert, CheckCircle, RotateCcw } from 'lucide-react';

interface EnergyStatsProps {
  stats: UserStats;
  tasks: Task[];
  onResetDailyEnergy: () => void;
  onUpdateDailyCap: (cap: number) => void;
}

export const EnergyStats: React.FC<EnergyStatsProps> = ({
  stats,
  tasks,
  onResetDailyEnergy,
  onUpdateDailyCap,
}) => {
  const completedTasks = tasks.filter((t) => t.completed);

  const percentEnergy = Math.min(100, Math.round((stats.todayEnergySpent / stats.dailyEnergyCap) * 100));
  const isNearBurnout = percentEnergy >= 85;

  // Aggregate category distribution
  const categoryStats: Record<string, number> = {};
  tasks.forEach((t) => {
    categoryStats[t.category] = (categoryStats[t.category] || 0) + t.energyCost;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 font-mono text-xs text-amber-500 mb-1">
          <Zap size={14} />
          <span>STAMINA & PRODUCTIVITY TELEMETRY</span>
        </div>
        <h2 className="text-3xl font-serif tracking-tight" style={{ color: 'var(--theme-text)' }}>
          Alokasi Energi & Pencegahan Burnout
        </h2>
        <p className="font-mono text-xs mt-1" style={{ color: 'var(--theme-muted)' }}>
          Mengelola pekerjaan berdasarkan kapasitas energi mental, bukan sekadar jumlah jam kerja.
        </p>
      </div>

      {/* Burnout Prevention Alert */}
      {isNearBurnout && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 mb-8 tactile-shadow">
          <ShieldAlert size={20} className="text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs font-mono">
            <span className="font-bold text-amber-300">Peringatan Kapasitas Stamina:</span> Anda telah menggunakan {percentEnergy}% dari batas energi harian ({stats.todayEnergySpent}/{stats.dailyEnergyCap} EP). Disarankan untuk tidak menambah tugas berat lagi hari ini.
          </div>
        </div>
      )}

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {/* Stamina Spent */}
        <div className="p-5 rounded-2xl border tactile-shadow-sm"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)'
          }}
        >
          <div className="flex items-center justify-between text-amber-400 mb-2">
            <span className="text-[11px] font-mono uppercase">Energi Terpakai</span>
            <Zap size={16} />
          </div>
          <div className="text-2xl sm:text-3xl font-display font-bold" style={{ color: 'var(--theme-text)' }}>
            {stats.todayEnergySpent} <span className="text-xs font-mono font-normal text-slate-400">/ {stats.dailyEnergyCap} EP</span>
          </div>
        </div>

        {/* Focus Minutes */}
        <div className="p-5 rounded-2xl border tactile-shadow-sm"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)'
          }}
        >
          <div className="flex items-center justify-between text-emerald-400 mb-2">
            <span className="text-[11px] font-mono uppercase">Waktu Fokus</span>
            <Clock size={16} />
          </div>
          <div className="text-2xl sm:text-3xl font-display font-bold" style={{ color: 'var(--theme-text)' }}>
            {stats.totalFocusMinutes} <span className="text-xs font-mono font-normal text-slate-400">Menit</span>
          </div>
        </div>

        {/* Streak */}
        <div className="p-5 rounded-2xl border tactile-shadow-sm"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)'
          }}
        >
          <div className="flex items-center justify-between text-orange-400 mb-2">
            <span className="text-[11px] font-mono uppercase">Streak Harian</span>
            <Flame size={16} />
          </div>
          <div className="text-2xl sm:text-3xl font-display font-bold" style={{ color: 'var(--theme-text)' }}>
            {stats.streakDays} <span className="text-xs font-mono font-normal text-slate-400">Hari</span>
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="p-5 rounded-2xl border tactile-shadow-sm"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)'
          }}
        >
          <div className="flex items-center justify-between text-sky-400 mb-2">
            <span className="text-[11px] font-mono uppercase">Tuntas</span>
            <CheckCircle size={16} />
          </div>
          <div className="text-2xl sm:text-3xl font-display font-bold" style={{ color: 'var(--theme-text)' }}>
            {completedTasks.length} <span className="text-xs font-mono font-normal text-slate-400">Tugas</span>
          </div>
        </div>
      </div>

      {/* Main Stamina Gauge Section */}
      <div className="p-6 sm:p-8 rounded-3xl border mb-8 tactile-shadow"
        style={{
          backgroundColor: 'var(--theme-card)',
          borderColor: 'var(--theme-border)'
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-xl font-display font-bold" style={{ color: 'var(--theme-text)' }}>
              Stamina Meter Harian
            </h3>
            <p className="text-xs font-mono mt-0.5" style={{ color: 'var(--theme-muted)' }}>
              Alokasi ideal: 100-120 EP per hari untuk menjaga produktivitas berkelanjutan.
            </p>
          </div>
          <button
            onClick={() => {
              sound.playClick();
              onResetDailyEnergy();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono hover:text-amber-400 transition-all self-start sm:self-auto"
            style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
          >
            <RotateCcw size={13} />
            <span>Reset Hari Ini</span>
          </button>
        </div>

        {/* Daily Energy Cap Presets */}
        <div className="flex flex-wrap items-center gap-2 mb-4 font-mono text-xs">
          <span style={{ color: 'var(--theme-muted)' }}>Batas Kapasitas:</span>
          {[80, 120, 160].map((cap) => (
            <button
              key={cap}
              onClick={() => {
                sound.playClick();
                onUpdateDailyCap(cap);
              }}
              className={`px-2.5 py-1 rounded-lg border transition-all ${
                stats.dailyEnergyCap === cap
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500 font-bold'
                  : 'hover:text-amber-400'
              }`}
              style={{
                borderColor: stats.dailyEnergyCap === cap ? undefined : 'var(--theme-border)',
                color: stats.dailyEnergyCap === cap ? undefined : 'var(--theme-text)'
              }}
            >
              {cap} EP
            </button>
          ))}
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full h-4 rounded-full bg-slate-900 border overflow-hidden p-0.5 mb-3"
          style={{ borderColor: 'var(--theme-border)' }}
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isNearBurnout ? 'bg-gradient-to-r from-amber-500 to-rose-500' : 'bg-gradient-to-r from-emerald-500 to-amber-400'
            }`}
            style={{ width: `${percentEnergy}%` }}
          />
        </div>

        <div className="flex justify-between font-mono text-xs text-slate-400">
          <span>0 EP (Fresh)</span>
          <span className="font-bold text-amber-400">{percentEnergy}% Kapasitas</span>
          <span>{stats.dailyEnergyCap} EP (Batas Maksimal)</span>
        </div>
      </div>

      {/* Category Energy Breakdown */}
      <div className="p-6 rounded-3xl border tactile-shadow"
        style={{
          backgroundColor: 'var(--theme-card)',
          borderColor: 'var(--theme-border)'
        }}
      >
        <h3 className="text-lg font-display font-bold mb-4" style={{ color: 'var(--theme-text)' }}>
          Distribusi Beban Menurut Kategori
        </h3>

        <div className="space-y-3 font-mono text-xs">
          {Object.entries(categoryStats).map(([cat, totalEp]) => (
            <div key={cat} className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300 font-semibold">#{cat}</span>
                <span className="text-amber-400">{totalEp} EP</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-500/80 rounded-full"
                  style={{ width: `${Math.min(100, (totalEp / 120) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
