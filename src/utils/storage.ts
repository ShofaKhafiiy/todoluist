import type { Task, UserStats } from '../types/todo';

const TASKS_STORAGE_KEY = 'chrono_deck_tasks_v1';
const STATS_STORAGE_KEY = 'chrono_deck_stats_v1';
const THEME_STORAGE_KEY = 'chrono_deck_theme_v1';

export const INITIAL_TASKS: Task[] = [
  {
    id: 't-1',
    title: 'Finalisasi Arsitektur State Management & WebSocket Sync',
    description: 'Pastikan modul realtime sync dan cache invalidation diuji dengan latency 200ms.',
    category: 'Deep Work',
    priority: 'urgent',
    energy: 'high',
    energyCost: 60,
    deadline: 'Hari ini, 17:00',
    createdAt: Date.now() - 1000 * 60 * 60 * 4, // 4 hours ago
    completed: false,
    focusMinutesTotal: 25,
  },
  {
    id: 't-2',
    title: 'Desain Komponen Tactile Card & Feedback Physics',
    description: 'Gunakan drop shadow tebal 4px, border 1.5px, serta transisi springy saat di-hover.',
    category: 'Design System',
    priority: 'important',
    energy: 'med',
    energyCost: 35,
    deadline: 'Besok',
    createdAt: Date.now() - 1000 * 60 * 60 * 18,
    completed: false,
    focusMinutesTotal: 0,
  },
  {
    id: 't-3',
    title: 'Dokumentasi REST API & Swagger Schema',
    description: 'Lengkapi spesifikasi endpoint auth dan billing.',
    category: 'Documentation',
    priority: 'routine',
    energy: 'low',
    energyCost: 15,
    deadline: 'Minggu ini',
    createdAt: Date.now() - 1000 * 60 * 60 * 72, // 3 days ago (decaying!)
    completed: false,
    focusMinutesTotal: 10,
  },
  {
    id: 't-4',
    title: 'Review PR: Optimasi Query Database',
    description: 'Periksa indexation pada table transaksi.',
    category: 'Dev Ops',
    priority: 'important',
    energy: 'med',
    energyCost: 35,
    deadline: 'Hari ini',
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
    completed: false,
    focusMinutesTotal: 0,
  },
  {
    id: 't-5',
    title: 'Mindful Walk 15 Menit & Minum Air Putih',
    description: 'Istirahatkan mata dari layar untuk reset dopamine.',
    category: 'Wellness',
    priority: 'routine',
    energy: 'low',
    energyCost: 15,
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
    completed: true,
    completedAt: Date.now() - 1000 * 60 * 45,
    focusMinutesTotal: 15,
  }
];

export const INITIAL_STATS: UserStats = {
  completedCount: 14,
  totalFocusMinutes: 185,
  dailyEnergyCap: 120,
  todayEnergySpent: 45,
  streakDays: 4,
  lastActiveDate: new Date().toISOString().split('T')[0],
};

export const getSavedTasks = (): Task[] => {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return INITIAL_TASKS;
    return JSON.parse(raw);
  } catch {
    return INITIAL_TASKS;
  }
};

export const saveTasks = (tasks: Task[]) => {
  try {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save tasks', e);
  }
};

export const getSavedStats = (): UserStats => {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return INITIAL_STATS;
    return JSON.parse(raw);
  } catch {
    return INITIAL_STATS;
  }
};

export const saveStats = (stats: UserStats) => {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch (e) {
    console.error('Failed to save stats', e);
  }
};

export const getSavedTheme = (): 'cyber' | 'paper' | 'sage' => {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'cyber' || raw === 'paper' || raw === 'sage') return raw;
    return 'cyber';
  } catch {
    return 'cyber';
  }
};

export const saveTheme = (theme: 'cyber' | 'paper' | 'sage') => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {}
};
