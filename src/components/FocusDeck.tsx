import React, { useState, useEffect, useRef } from 'react';
import type { Task, EnergyLevel } from '../types/todo';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  ArrowRight, 
  Play, 
  Pause, 
  RotateCcw, 
  Clock, 
  Zap, 
  Calendar, 
  Tag, 
  Sparkles,
  Layers,
  Flame
} from 'lucide-react';

interface FocusDeckProps {
  tasks: Task[];
  onCompleteTask: (taskId: string) => void;
  onUpdateTaskFocusTime: (taskId: string, additionalMinutes: number) => void;
  onOpenQuickAdd: () => void;
}

export const FocusDeck: React.FC<FocusDeckProps> = ({
  tasks,
  onCompleteTask,
  onUpdateTaskFocusTime,
  onOpenQuickAdd,
}) => {
  // Only pending tasks in the deck
  const activeTasks = tasks.filter((t) => !t.completed);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Timer states
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [customSessionMinutes, setCustomSessionMinutes] = useState(25);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Change session length preset
  const applyPreset = (minutes: number) => {
    sound.playClick();
    setIsTimerRunning(false);
    setCustomSessionMinutes(minutes);
    setTimerSeconds(minutes * 60);
  };

  // Safeguard index if list shrinks
  const safeIndex = activeTasks.length === 0 ? 0 : Math.min(currentIndex, activeTasks.length - 1);
  const currentTask: Task | undefined = activeTasks[safeIndex];
  const nextTask: Task | undefined = activeTasks[(safeIndex + 1) % activeTasks.length];
  const thirdTask: Task | undefined = activeTasks[(safeIndex + 2) % activeTasks.length];

  // Timer interval handling
  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsTimerRunning(false);
            sound.playTimerDone();
            if (currentTask) {
              onUpdateTaskFocusTime(currentTask.id, customSessionMinutes);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, currentTask, customSessionMinutes, onUpdateTaskFocusTime]);

  // Reset the chrono timer whenever the focused card changes
  useEffect(() => {
    setIsTimerRunning(false);
    setTimerSeconds(customSessionMinutes * 60);
  }, [currentTask?.id, customSessionMinutes]);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in input or textarea
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      if (e.key === 'Enter' && currentTask) {
        e.preventDefault();
        handleComplete();
      } else if (e.key === 'ArrowRight' || e.key === 'k') {
        e.preventDefault();
        handleNextCard();
      } else if (e.key === ' ' && currentTask) {
        e.preventDefault();
        toggleTimer();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentTask, isTimerRunning, activeTasks.length, safeIndex]);

  const handleNextCard = () => {
    if (activeTasks.length <= 1) return;
    sound.playSwipe();
    setCurrentIndex((prev) => (prev + 1) % activeTasks.length);
  };

  const handleComplete = () => {
    if (!currentTask) return;
    sound.playSuccess();

    // Trigger celebratory confetti
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.65 },
      colors: ['#f59e0b', '#10b981', '#38bdf8', '#fbbf24']
    });

    // Save timer focus time if elapsed
    const elapsedMinutes = Math.floor((customSessionMinutes * 60 - timerSeconds) / 60);
    if (elapsedMinutes > 0) {
      onUpdateTaskFocusTime(currentTask.id, elapsedMinutes);
    }

    // Reset timer
    setIsTimerRunning(false);
    setTimerSeconds(customSessionMinutes * 60);

    onCompleteTask(currentTask.id);
  };

  const toggleTimer = () => {
    sound.playClick();
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    sound.playClick();
    setIsTimerRunning(false);
    setTimerSeconds(customSessionMinutes * 60);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Age calculation for decay indicator
  const getTaskAgeHours = (createdAt: number) => {
    return Math.floor((Date.now() - createdAt) / (1000 * 60 * 60));
  };

  const priorityColor = (p: string) => {
    switch (p) {
      case 'urgent': return 'bg-rose-500/15 text-rose-400 border-rose-500/30';
      case 'important': return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      default: return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
    }
  };

  const energyCostLabel = (cost: number, lvl: EnergyLevel) => {
    return `${cost} EP (${lvl.toUpperCase()})`;
  };

  // If no active tasks left!
  if (activeTasks.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 tactile-shadow">
          <Sparkles size={36} />
        </div>
        <h2 className="text-3xl font-serif tracking-tight mb-2" style={{ color: 'var(--theme-text)' }}>
          Deck Selesai Bersih!
        </h2>
        <p className="font-mono text-sm max-w-md mx-auto mb-8" style={{ color: 'var(--theme-muted)' }}>
          Semua tugas aktif telah diselesaikan. Stamina Anda optimal hari ini.
        </p>
        <button
          onClick={() => {
            sound.playClick();
            onOpenQuickAdd();
          }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-sm tactile-shadow transition-all"
        >
          <Sparkles size={16} />
          <span>Ambil Tugas Baru ke Deck</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Top Deck Info */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 font-mono text-xs" style={{ color: 'var(--theme-muted)' }}>
          <Layers size={14} className="text-amber-500" />
          <span>NOW FOCUS DECK</span>
          <span>·</span>
          <span className="font-bold text-amber-500">
            Kartu {safeIndex + 1} dari {activeTasks.length}
          </span>
        </div>

        {/* Hotkey Guide Indicator */}
        <div className="hidden sm:flex items-center gap-3 font-mono text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">Space</kbd> Timer
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">→</kbd> Lewati
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-200">Enter</kbd> Selesai
          </span>
        </div>
      </div>

      {/* Tactile Physical Deck Container */}
      <div className="relative pt-6 pb-4">
        {/* Card 3 (Bottom-most shadow card) */}
        {activeTasks.length > 2 && thirdTask && (
          <div 
            className="absolute inset-x-8 top-0 h-96 rounded-3xl border opacity-30 transform scale-90 translate-y-3 pointer-events-none transition-all duration-300"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)'
            }}
          />
        )}

        {/* Card 2 (Next Card peek) */}
        {activeTasks.length > 1 && nextTask && (
          <div 
            onClick={handleNextCard}
            title="Klik untuk ganti ke kartu ini"
            className="absolute inset-x-4 top-3 h-[480px] rounded-3xl border opacity-60 transform scale-95 translate-y-2 cursor-pointer hover:opacity-80 transition-all duration-300 tactile-shadow"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)'
            }}
          >
            <div className="p-6 flex items-center justify-between font-mono text-xs text-slate-400">
              <span className="font-semibold truncate max-w-xs">{nextTask.title}</span>
              <span className="text-amber-400 flex items-center gap-1">
                Berikutnya <ArrowRight size={12} />
              </span>
            </div>
          </div>
        )}

        {/* Primary Active Focus Card (Front & Center) */}
        {currentTask && (
          <motion.div
            key={currentTask.id}
            initial={{ opacity: 0, y: 24, scale: 0.97, rotate: -0.4 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="relative z-10 rounded-3xl border p-6 sm:p-8 tactile-shadow-lg"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)'
            }}
          >
            {/* Header tags: Priority, Category, Energy */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold uppercase border ${priorityColor(currentTask.priority)}`}>
                  {currentTask.priority}
                </span>
                <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono border border-slate-700/50 bg-slate-800/40 text-slate-300">
                  <Tag size={12} className="text-amber-400" />
                  {currentTask.category}
                </span>
              </div>

              {/* Energy Cost & Age */}
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/25 font-bold">
                  <Zap size={12} />
                  {energyCostLabel(currentTask.energyCost, currentTask.energy)}
                </span>
              </div>
            </div>

            {/* Task Title & High-Contrast Typography */}
            <div className="mb-4">
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight leading-snug" style={{ color: 'var(--theme-text)' }}>
                {currentTask.title}
              </h1>
              {currentTask.description && (
                <p className="mt-3 text-sm sm:text-base leading-relaxed font-sans" style={{ color: 'var(--theme-muted)' }}>
                  {currentTask.description}
                </p>
              )}
            </div>

            {/* Meta Row: Deadline & Decay Alert */}
            <div className="flex flex-wrap items-center gap-4 py-3 border-y font-mono text-xs mb-8"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              {currentTask.deadline && (
                <div className="flex items-center gap-1.5 text-amber-400">
                  <Calendar size={13} />
                  <span>Target: {currentTask.deadline}</span>
                </div>
              )}
              {currentTask.focusMinutesTotal > 0 && (
                <div className="flex items-center gap-1.5 text-emerald-400">
                  <Clock size={13} />
                  <span>Terfokus: {currentTask.focusMinutesTotal} Menit</span>
                </div>
              )}
              {getTaskAgeHours(currentTask.createdAt) >= 24 && (
                <div className="flex items-center gap-1.5 text-rose-400">
                  <Flame size={13} />
                  <span>Mengendap {getTaskAgeHours(currentTask.createdAt)} jam di deck</span>
                </div>
              )}
            </div>

            {/* Integrated Chrono Focus Timer */}
            <div className="p-4 sm:p-5 rounded-2xl border mb-8 flex flex-col sm:flex-row items-center justify-between gap-4"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--theme-bg) 65%, var(--theme-card))',
                borderColor: 'var(--theme-border)'
              }}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center font-mono font-bold text-amber-400">
                  <Clock size={20} />
                </div>
                <div>
                  <div className="text-xs font-mono font-bold" style={{ color: 'var(--theme-text)' }}>
                    CHRONO FOCUS TIMER
                  </div>
                  <div className="text-[11px] font-mono" style={{ color: 'var(--theme-muted)' }}>
                    {isTimerRunning ? 'Sesi fokus sedang berjalan...' : `Sesi ${customSessionMinutes} menit tanpa distraksi`}
                  </div>
                  {/* Session presets */}
                  <div className="flex items-center gap-1 mt-1.5">
                    {[15, 25, 45].map((mins) => (
                      <button
                        key={mins}
                        onClick={() => applyPreset(mins)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono border transition-all ${
                          customSessionMinutes === mins
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 font-bold'
                            : 'border-transparent text-slate-400 hover:text-amber-400'
                        }`}
                      >
                        {mins}m
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Countdown Display & Controls */}
              <div className="flex items-center gap-3">
                <span className="text-3xl font-mono font-bold tracking-tight text-amber-400 px-3 py-1 rounded-xl border"
                  style={{ backgroundColor: 'var(--theme-bg)', borderColor: 'var(--theme-border)' }}>
                  {formatTime(timerSeconds)}
                </span>
                <button
                  onClick={toggleTimer}
                  title={isTimerRunning ? 'Pause Timer' : 'Mulai Timer'}
                  className="p-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 tactile-shadow font-bold transition-all"
                >
                  {isTimerRunning ? <Pause size={18} /> : <Play size={18} className="fill-slate-950" />}
                </button>
                <button
                  onClick={resetTimer}
                  title="Reset Timer"
                  className="p-3 rounded-xl border hover:border-amber-500/50 transition-all"
                  style={{ borderColor: 'var(--theme-border)', color: 'var(--theme-text)' }}
                >
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>

            {/* Deck Action Primary Controls */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              {/* Complete Task (Primary Call to Action) */}
              <button
                onClick={handleComplete}
                className="w-full sm:flex-1 py-4 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-bold text-sm sm:text-base flex items-center justify-center gap-2 tactile-shadow transition-all active:translate-y-0.5"
              >
                <CheckCircle2 size={20} className="stroke-[2.5]" />
                <span>Selesaikan Kartu Ini (Enter)</span>
              </button>

              {/* Skip / Next Card */}
              {activeTasks.length > 1 && (
                <button
                  onClick={handleNextCard}
                  className="w-full sm:w-auto py-4 px-5 rounded-2xl border font-mono text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all hover:border-amber-500/50 hover:text-amber-400"
                  style={{
                    borderColor: 'var(--theme-border)',
                    color: 'var(--theme-text)'
                  }}
                >
                  <span>Tunda & Lanjut</span>
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
