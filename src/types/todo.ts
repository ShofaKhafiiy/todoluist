export type Priority = 'urgent' | 'important' | 'routine';
export type EnergyLevel = 'low' | 'med' | 'high'; // 10 EP, 25 EP, 50 EP
export type ViewMode = 'focus' | 'orbit' | 'deck' | 'stats';
export type ThemeMode = 'cyber' | 'paper' | 'sage';

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: string;
  priority: Priority;
  energy: EnergyLevel;
  energyCost: number; // Low = 15, Med = 35, High = 60
  deadline?: string;
  createdAt: number;
  completed: boolean;
  completedAt?: number;
  focusMinutesTotal: number;
  decayScore?: number; // 0 (fresh) to 100 (needs attention / decaying)
}

export interface UserStats {
  completedCount: number;
  totalFocusMinutes: number;
  dailyEnergyCap: number; // e.g. 100 EP
  todayEnergySpent: number;
  streakDays: number;
  lastActiveDate: string;
}
