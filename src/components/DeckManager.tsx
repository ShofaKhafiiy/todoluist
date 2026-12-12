import React, { useState } from 'react';
import type { Task, Priority, EnergyLevel } from '../types/todo';
import { sound } from '../utils/audio';
import { 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Zap, 
  Plus, 
  Search, 
  Layers, 
  Calendar
} from 'lucide-react';

interface DeckManagerProps {
  tasks: Task[];
  onAddTask: (newTask: Omit<Task, 'id' | 'createdAt' | 'completed' | 'focusMinutesTotal'>) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onSelectForFocus: (taskId: string) => void;
}

export const DeckManager: React.FC<DeckManagerProps> = ({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onSelectForFocus,
}) => {
  // Input form state
  const [titleInput, setTitleInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Deep Work');
  const [priorityInput, setPriorityInput] = useState<Priority>('important');
  const [energyInput, setEnergyInput] = useState<EnergyLevel>('med');
  const [deadlineInput, setDeadlineInput] = useState('');
  const [showFullForm, setShowFullForm] = useState(false);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');

  // Categories list
  const existingCategories = Array.from(new Set(tasks.map((t) => t.category).filter(Boolean)));
  const allCategories = ['all', ...existingCategories];

  // Natural language parsing helper
  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleInput.trim()) return;

    sound.playClick();

    let title = titleInput;
    let priority: Priority = priorityInput;
    let category = categoryInput;
    let energy: EnergyLevel = energyInput;
    let deadline = deadlineInput;

    // Detect tags in title: #category
    const catMatch = title.match(/#(\w+)/);
    if (catMatch) {
      category = catMatch[1];
      title = title.replace(catMatch[0], '').trim();
    }

    // Detect priority: @urgent or @high or @low
    if (/@(urgent|tinggi|high)/i.test(title)) {
      priority = 'urgent';
      title = title.replace(/@(urgent|tinggi|high)/i, '').trim();
    } else if (/@(low|rendah|rutin)/i.test(title)) {
      priority = 'routine';
      title = title.replace(/@(low|rendah|rutin)/i, '').trim();
    }

    // Detect energy: ⚡high or ⚡low or ⚡60
    if (/⚡(high|berat|60)/i.test(title)) {
      energy = 'high';
      title = title.replace(/⚡(high|berat|60)/i, '').trim();
    } else if (/⚡(low|ringan|15)/i.test(title)) {
      energy = 'low';
      title = title.replace(/⚡(low|ringan|15)/i, '').trim();
    }

    // Detect deadline: !besok or !hari-ini
    if (/!(besok|tomorrow)/i.test(title)) {
      deadline = 'Besok';
      title = title.replace(/!(besok|tomorrow)/i, '').trim();
    } else if (/!(hari-ini|today)/i.test(title)) {
      deadline = 'Hari ini';
      title = title.replace(/!(hari-ini|today)/i, '').trim();
    }

    const energyCosts = { low: 15, med: 35, high: 60 };

    onAddTask({
      title: title || titleInput,
      category: category || 'Umum',
      priority,
      energy,
      energyCost: energyCosts[energy],
      deadline: deadline || undefined,
    });

    setTitleInput('');
    setDeadlineInput('');
    setShowFullForm(false);
  };

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    const matchesStatus = filterStatus === 'all' ||
      (filterStatus === 'pending' && !t.completed) ||
      (filterStatus === 'completed' && t.completed);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Quick Input Bar with Tactile styling */}
      <div className="rounded-2xl border p-4 sm:p-5 mb-8 tactile-shadow transition-all"
        style={{
          backgroundColor: 'var(--theme-card)',
          borderColor: 'var(--theme-border)'
        }}
      >
        <form onSubmit={handleQuickSubmit}>
          <div className="flex items-center gap-3">
            <input
              type="text"
              name="quick-task-title"
              id="quick-task-title"
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder="Ketik tugas baru... (contoh: Kirim laporan #kerja @urgent ⚡high !besok)"
              className="flex-1 bg-transparent border-none outline-none font-sans text-sm sm:text-base font-medium placeholder:text-slate-500"
              style={{ color: 'var(--theme-text)' }}
            />
            <button
              type="button"
              onClick={() => setShowFullForm(!showFullForm)}
              className="px-2.5 py-1.5 rounded-lg border text-xs font-mono text-slate-400 hover:text-amber-400 hover:border-amber-500/40 transition-all"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              {showFullForm ? 'Tutup Pilihan' : '+ Detail'}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs tactile-shadow transition-all flex items-center gap-1.5"
            >
              <Plus size={15} className="stroke-[3]" />
              <span>Simpan</span>
            </button>
          </div>

          {/* Expanded Details Form */}
          {showFullForm && (
            <div className="mt-4 pt-4 border-t grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono"
              style={{ borderColor: 'var(--theme-border)' }}
            >
              {/* Category */}
              <div>
                <label className="block mb-1 text-slate-400">Kategori</label>
                <input
                  type="text"
                  name="task-category"
                  id="task-category"
                  value={categoryInput}
                  onChange={(e) => setCategoryInput(e.target.value)}
                  placeholder="Misal: Deep Work"
                  className="field w-full px-2.5 py-1.5 text-xs font-mono"
                  style={{ borderColor: 'var(--theme-border)' }}
                />
              </div>

              {/* Priority */}
              <div>
                <label className="block mb-1 text-slate-400">Prioritas</label>
                <select
                  name="task-priority"
                  id="task-priority"
                  value={priorityInput}
                  onChange={(e) => setPriorityInput(e.target.value as Priority)}
                  className="field w-full px-2.5 py-1.5 text-xs font-mono"
                  style={{ borderColor: 'var(--theme-border)' }}
                >
                  <option value="urgent">Urgent</option>
                  <option value="important">Important</option>
                  <option value="routine">Routine</option>
                </select>
              </div>

              {/* Energy Stamina */}
              <div>
                <label className="block mb-1 text-slate-400">Beban Stamina</label>
                <select
                  name="task-energy"
                  id="task-energy"
                  value={energyInput}
                  onChange={(e) => setEnergyInput(e.target.value as EnergyLevel)}
                  className="field w-full px-2.5 py-1.5 text-xs font-mono"
                  style={{ borderColor: 'var(--theme-border)' }}
                >
                  <option value="low">Low (15 EP)</option>
                  <option value="med">Medium (35 EP)</option>
                  <option value="high">High (60 EP)</option>
                </select>
              </div>

              {/* Target / Deadline */}
              <div>
                <label className="block mb-1 text-slate-400">Deadline</label>
                <input
                  type="text"
                  name="task-deadline"
                  id="task-deadline"
                  value={deadlineInput}
                  onChange={(e) => setDeadlineInput(e.target.value)}
                  placeholder="Misal: Hari ini, 18:00"
                  className="field w-full px-2.5 py-1.5 text-xs font-mono"
                  style={{ borderColor: 'var(--theme-border)' }}
                />
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            name="task-search"
            id="task-search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari tugas atau tag..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border text-xs font-mono outline-none focus:border-amber-500"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)',
              color: 'var(--theme-text)'
            }}
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1 p-1 rounded-xl border self-start sm:self-auto"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)'
          }}
        >
          {(['all', 'pending', 'completed'] as const).map((status) => (
            <button
              key={status}
              onClick={() => {
                sound.playClick();
                setFilterStatus(status);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono capitalize transition-all ${
                filterStatus === status
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {status === 'all' ? 'Semua' : status === 'pending' ? 'Aktif' : 'Selesai'}
            </button>
          ))}
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-6 scrollbar-none">
        {allCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              sound.playClick();
              setSelectedCategory(cat);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-mono whitespace-nowrap transition-all border ${
              selectedCategory === cat
                ? 'bg-amber-500/20 text-amber-400 border-amber-500 font-bold'
                : 'border-slate-800 bg-slate-900/30 text-slate-400 hover:border-slate-700'
            }`}
          >
            {cat === 'all' ? 'Semua Kategori' : `#${cat}`}
          </button>
        ))}
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border font-mono text-xs"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)',
              color: 'var(--theme-muted)'
            }}
          >
            Tidak ada tugas yang sesuai kriteria pencarian.
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-start justify-between gap-4 tactile-shadow-sm ${
                task.completed ? 'opacity-50' : 'hover:border-amber-500/40'
              }`}
              style={{
                backgroundColor: 'var(--theme-card)',
                borderColor: 'var(--theme-border)'
              }}
            >
              {/* Checkbox & Details */}
              <div className="flex items-start gap-3 flex-1">
                <button
                  onClick={() => {
                    if (!task.completed) sound.playSuccess();
                    else sound.playClick();
                    onToggleTask(task.id);
                  }}
                  className="mt-0.5 text-slate-400 hover:text-emerald-400 transition-colors"
                >
                  {task.completed ? (
                    <CheckCircle2 size={20} className="text-emerald-400 fill-emerald-400/20" />
                  ) : (
                    <Circle size={20} />
                  )}
                </button>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                      task.priority === 'urgent' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                      task.priority === 'important' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                      'bg-slate-700/30 text-slate-400'
                    }`}>
                      {task.priority}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      #{task.category}
                    </span>
                    <span className="text-[10px] font-mono text-amber-400 flex items-center gap-0.5">
                      <Zap size={10} /> {task.energyCost} EP
                    </span>
                  </div>

                  <h4 className={`text-base font-semibold ${task.completed ? 'line-through text-slate-500' : ''}`}
                    style={{ color: task.completed ? undefined : 'var(--theme-text)' }}
                  >
                    {task.title}
                  </h4>

                  {task.description && (
                    <p className="text-xs font-sans mt-1 text-slate-400 line-clamp-2">
                      {task.description}
                    </p>
                  )}

                  {task.deadline && (
                    <div className="flex items-center gap-1 font-mono text-[11px] text-amber-400/90 mt-2">
                      <Calendar size={11} />
                      <span>{task.deadline}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5">
                {!task.completed && (
                  <button
                    onClick={() => {
                      sound.playClick();
                      onSelectForFocus(task.id);
                    }}
                    title="Pindahkan langsung ke Focus Deck"
                    className="p-2 rounded-xl border hover:border-amber-500/50 hover:text-amber-400 transition-all font-mono text-xs flex items-center gap-1 text-slate-300"
                    style={{ borderColor: 'var(--theme-border)' }}
                  >
                    <Layers size={14} />
                    <span className="hidden sm:inline">Focus</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    sound.playClick();
                    onDeleteTask(task.id);
                  }}
                  title="Hapus Tugas"
                  className="p-2 rounded-xl border border-transparent hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-400 text-slate-500 transition-all"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
