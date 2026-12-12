import React from 'react';
import type { ViewMode, ThemeMode, UserStats } from '../types/todo';
import { sound } from '../utils/audio';
import { 
  Layers, 
  Orbit, 
  ListTodo, 
  Activity, 
  Volume2, 
  VolumeX, 
  Palette, 
  Zap, 
  Plus
} from 'lucide-react';

interface NavbarProps {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  stats: UserStats;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
  onOpenQuickAdd: () => void;
  pendingCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  viewMode,
  setViewMode,
  theme,
  setTheme,
  stats,
  isMuted,
  setIsMuted,
  onOpenQuickAdd,
  pendingCount,
}) => {
  const toggleSound = () => {
    const next = !isMuted;
    setIsMuted(next);
    sound.isMuted = next;
    if (!next) sound.playClick();
  };

  const cycleTheme = () => {
    sound.playClick();
    const themes: ThemeMode[] = ['cyber', 'paper', 'sage'];
    const nextIndex = (themes.indexOf(theme) + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const navItems = [
    { mode: 'focus' as ViewMode, label: 'Focus Deck', icon: Layers, badge: pendingCount > 0 ? pendingCount : null },
    { mode: 'orbit' as ViewMode, label: 'Gravity Orbit', icon: Orbit },
    { mode: 'deck' as ViewMode, label: 'All Tasks', icon: ListTodo },
    { mode: 'stats' as ViewMode, label: 'Stamina', icon: Activity },
  ];

  const energyPercent = Math.min(100, Math.round((stats.todayEnergySpent / stats.dailyEnergyCap) * 100));

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md border-b transition-colors duration-300"
      style={{
        backgroundColor: 'var(--theme-bg)',
        borderColor: 'var(--theme-border)',
        opacity: 0.96
      }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand & Concept Title */}
        <div className="hidden sm:flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center font-mono font-bold text-amber-500 tactile-shadow-sm">
            ⚡
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold tracking-tight text-lg leading-none" style={{ color: 'var(--theme-text)' }}>
                CHRONO DECK
              </span>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/25">
                v1.2
              </span>
            </div>
            <p className="text-[11px] font-mono leading-tight" style={{ color: 'var(--theme-muted)' }}>
              Tactile & Spatial Focus Engine
            </p>
          </div>
        </div>

        {/* View Mode Segmented Controls */}
        <nav className="flex items-center p-1 rounded-xl border"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)'
          }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = viewMode === item.mode;
            return (
              <button
                key={item.mode}
                onClick={() => {
                  sound.playClick();
                  setViewMode(item.mode);
                }}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-mono transition-all duration-150 relative ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-semibold tactile-shadow-sm shadow-amber-500/20'
                    : 'hover:text-amber-400 opacity-80 hover:opacity-100'
                }`}
                style={{
                  color: isActive ? '#090d16' : 'var(--theme-text)'
                }}
              >
                <Icon size={14} className={isActive ? 'stroke-[2.5]' : 'stroke-2'} />
                <span className="hidden md:inline">{item.label}</span>
                {item.badge !== null && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive ? 'bg-slate-900 text-amber-300' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Utility: Energy Meter, Quick Add, Theme, Audio */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Energy Stamina Meter */}
          <div 
            title={`Hari ini: ${stats.todayEnergySpent} / ${stats.dailyEnergyCap} EP`}
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)',
              color: 'var(--theme-text)'
            }}
          >
            <Zap size={13} className="text-amber-400 fill-amber-400/30" />
            <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
              <div 
                className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${energyPercent}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-amber-400">
              {stats.todayEnergySpent} EP
            </span>
          </div>

          {/* Quick Add Button */}
          <button
            onClick={() => {
              sound.playClick();
              onOpenQuickAdd();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold font-mono transition-all tactile-shadow active:translate-x-0.5 active:translate-y-0.5"
          >
            <Plus size={14} className="stroke-[3]" />
            <span className="hidden sm:inline">Tugas Baru</span>
          </button>

          {/* Theme Cycler */}
          <button
            onClick={cycleTheme}
            title={`Ganti Tema (Saat ini: ${theme.toUpperCase()})`}
            className="p-2 rounded-lg border transition-all hover:border-amber-500/50"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)',
              color: 'var(--theme-text)'
            }}
          >
            <Palette size={16} />
          </button>

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            title={isMuted ? 'Nyalakan Audio' : 'Mute Audio'}
            className="p-2 rounded-lg border transition-all hover:border-amber-500/50"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)',
              color: isMuted ? 'var(--theme-muted)' : '#f59e0b'
            }}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
};
