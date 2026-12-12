import React, { useState, useEffect } from 'react';
import type { Task, ViewMode, ThemeMode, UserStats } from './types/todo';
import { 
  getSavedTasks, 
  saveTasks, 
  getSavedStats, 
  saveStats, 
  getSavedTheme, 
  saveTheme 
} from './utils/storage';
import { sound } from './utils/audio';
import { Navbar } from './components/Navbar';
import { FocusDeck } from './components/FocusDeck';
import { OrbitView } from './components/OrbitView';
import { DeckManager } from './components/DeckManager';
import { EnergyStats } from './components/EnergyStats';
import { Sparkles, X, Plus } from 'lucide-react';

export function App() {
  const [tasks, setTasks] = useState<Task[]>(() => getSavedTasks());
  const [stats, setStats] = useState<UserStats>(() => getSavedStats());
  const [theme, setThemeState] = useState<ThemeMode>(() => getSavedTheme());
  const [viewMode, setViewMode] = useState<ViewMode>('focus');
  const [isMuted, setIsMuted] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  // Sync theme with HTML data attribute
  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    saveTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Sync tasks with LocalStorage
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  // Sync stats with LocalStorage
  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  // Task Actions
  const handleAddTask = (newTaskData: Omit<Task, 'id' | 'createdAt' | 'completed' | 'focusMinutesTotal'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: `task-${Date.now()}`,
      createdAt: Date.now(),
      completed: false,
      focusMinutesTotal: 0,
    };

    setTasks((prev) => [newTask, ...prev]);

    // Update stats today's energy spent
    setStats((prev) => ({
      ...prev,
      todayEnergySpent: prev.todayEnergySpent + newTask.energyCost,
    }));
  };

  const handleCompleteTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            completed: true,
            completedAt: Date.now(),
          };
        }
        return t;
      })
    );

    setStats((prev) => ({
      ...prev,
      completedCount: prev.completedCount + 1,
    }));
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const nextCompleted = !t.completed;
          return {
            ...t,
            completed: nextCompleted,
            completedAt: nextCompleted ? Date.now() : undefined,
          };
        }
        return t;
      })
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleUpdateTaskFocusTime = (taskId: string, additionalMinutes: number) => {
    if (additionalMinutes <= 0) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, focusMinutesTotal: t.focusMinutesTotal + additionalMinutes } : t))
    );
    setStats((prev) => ({
      ...prev,
      totalFocusMinutes: prev.totalFocusMinutes + additionalMinutes,
    }));
  };

  const handleSelectTaskForFocus = (taskId: string) => {
    // Reorder tasks so selected task is at the front
    setTasks((prev) => {
      const selected = prev.find((t) => t.id === taskId);
      if (!selected) return prev;
      const rest = prev.filter((t) => t.id !== taskId);
      return [selected, ...rest];
    });
    setViewMode('focus');
  };

  const handleResetDailyEnergy = () => {
    setStats((prev) => ({
      ...prev,
      todayEnergySpent: 0,
    }));
  };

  const handleUpdateDailyCap = (cap: number) => {
    setStats((prev) => ({
      ...prev,
      dailyEnergyCap: cap,
    }));
  };

  const pendingTasks = tasks.filter((t) => !t.completed);

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-300"
      style={{
        backgroundColor: 'var(--theme-bg)',
        color: 'var(--theme-text)'
      }}
    >
      {/* Navigation */}
      <Navbar
        viewMode={viewMode}
        setViewMode={setViewMode}
        theme={theme}
        setTheme={setTheme}
        stats={stats}
        isMuted={isMuted}
        setIsMuted={setIsMuted}
        onOpenQuickAdd={() => setIsQuickAddOpen(true)}
        pendingCount={pendingTasks.length}
      />

      {/* Main View Router */}
      <main className="flex-1 pb-16">
        {viewMode === 'focus' && (
          <FocusDeck
            tasks={tasks}
            onCompleteTask={handleCompleteTask}
            onUpdateTaskFocusTime={handleUpdateTaskFocusTime}
            onOpenQuickAdd={() => setIsQuickAddOpen(true)}
          />
        )}

        {viewMode === 'orbit' && (
          <OrbitView
            tasks={tasks}
            onSelectTaskForFocus={handleSelectTaskForFocus}
            onCompleteTask={handleCompleteTask}
          />
        )}

        {viewMode === 'deck' && (
          <DeckManager
            tasks={tasks}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onSelectForFocus={handleSelectTaskForFocus}
          />
        )}

        {viewMode === 'stats' && (
          <EnergyStats
            stats={stats}
            tasks={tasks}
            onResetDailyEnergy={handleResetDailyEnergy}
            onUpdateDailyCap={handleUpdateDailyCap}
          />
        )}
      </main>

      {/* Quick Add Modal */}
      {isQuickAddOpen && (
        <QuickAddModal
          onClose={() => setIsQuickAddOpen(false)}
          onAddTask={handleAddTask}
        />
      )}

      {/* Footer Branding */}
      <footer className="border-t py-6 text-center font-mono text-xs opacity-60"
        style={{ borderColor: 'var(--theme-border)' }}
      >
        CHRONO DECK · Spatial & Tactile Task Architecture · 2026
      </footer>
    </div>
  );
}

// Subcomponent for Quick Add Modal
function QuickAddModal({
  onClose,
  onAddTask,
}: {
  onClose: () => void;
  onAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed' | 'focusMinutesTotal'>) => void;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Deep Work');
  const [priority, setPriority] = useState<'urgent' | 'important' | 'routine'>('important');
  const [energy, setEnergy] = useState<'low' | 'med' | 'high'>('med');
  const [deadline, setDeadline] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    sound.playClick();
    const energyCosts = { low: 15, med: 35, high: 60 };

    onAddTask({
      title: title.trim(),
      category: category.trim() || 'General',
      priority,
      energy,
      energyCost: energyCosts[energy],
      deadline: deadline.trim() || undefined,
    });

    onClose();
  };

  // Close on Escape
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="w-full max-w-lg rounded-3xl border p-6 sm:p-8 tactile-shadow-lg relative"
        style={{
          backgroundColor: 'var(--theme-card)',
          borderColor: 'var(--theme-border)',
          color: 'var(--theme-text)'
        }}
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-400 hover:text-slate-100 transition-colors"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-2 font-mono text-xs text-amber-500 mb-2">
          <Sparkles size={14} />
          <span>TAMBAH TUGAS BARU KE DECK</span>
        </div>

        <h3 className="text-2xl font-serif tracking-tight mb-6">
          Input Tugas & Energi
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5">Judul Utama Tugas</label>
            <input
              type="text"
              name="modal-title"
              id="modal-title"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Misal: Refactoring Arsitektur State Management"
              className="field w-full px-4 py-3 text-sm font-medium"
              style={{ borderColor: 'var(--theme-border)' }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">Kategori</label>
              <input
                type="text"
                name="modal-category"
                id="modal-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Deep Work / Design"
                className="field w-full px-3 py-2 text-xs font-mono"
                style={{ borderColor: 'var(--theme-border)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">Target Deadline</label>
              <input
                type="text"
                name="modal-deadline"
                id="modal-deadline"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="Hari ini 17:00 / Besok"
                className="field w-full px-3 py-2 text-xs font-mono"
                style={{ borderColor: 'var(--theme-border)' }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">Prioritas</label>
              <select
                name="modal-priority"
                id="modal-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="field w-full px-3 py-2 text-xs font-mono"
                style={{ borderColor: 'var(--theme-border)' }}
              >
                <option value="urgent">Urgent (Prioritas Utama)</option>
                <option value="important">Important (Penting)</option>
                <option value="routine">Routine (Rutin)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">Beban Energi (EP)</label>
              <select
                name="modal-energy"
                id="modal-energy"
                value={energy}
                onChange={(e) => setEnergy(e.target.value as any)}
                className="field w-full px-3 py-2 text-xs font-mono"
                style={{ borderColor: 'var(--theme-border)' }}
              >
                <option value="low">Low (15 EP - Ringan)</option>
                <option value="med">Medium (35 EP - Sedang)</option>
                <option value="high">High (60 EP - Berat)</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border text-xs font-mono text-slate-400 hover:text-slate-200 transition-all"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs tactile-shadow transition-all flex items-center gap-1.5"
            >
              <Plus size={15} className="stroke-[3]" />
              <span>Tambahkan ke Deck</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
