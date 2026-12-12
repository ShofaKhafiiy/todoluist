import React, { useState, useEffect } from 'react';
import type { Task } from '../types/todo';
import { sound } from '../utils/audio';
import { Orbit, Sparkles, AlertTriangle, CheckCircle2, Layers } from 'lucide-react';

interface OrbitViewProps {
  tasks: Task[];
  onSelectTaskForFocus: (taskId: string) => void;
  onCompleteTask: (taskId: string) => void;
}

export const OrbitView: React.FC<OrbitViewProps> = ({
  tasks,
  onSelectTaskForFocus,
  onCompleteTask,
}) => {
  const activeTasks = tasks.filter((t) => !t.completed);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [rotationAngle, setRotationAngle] = useState(0);
  const [isRotating, setIsRotating] = useState(
    () => typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  // Gentle orbit rotation loop (paused while inspecting a task)
  useEffect(() => {
    if (!isRotating || selectedTaskId) return;
    const interval = setInterval(() => {
      setRotationAngle((prev) => (prev + 0.15) % 360);
    }, 50);
    return () => clearInterval(interval);
  }, [isRotating, selectedTaskId]);

  const selectedTask = activeTasks.find((t) => t.id === selectedTaskId);

  const selectNode = (taskId: string) => {
    sound.playClick();
    setSelectedTaskId(taskId);
  };

  // Group tasks by orbital rings based on gravity (Urgency + Priority)
  // Ring 1 (Inner - High Gravity: Urgent) Radius: 120px
  // Ring 2 (Middle - Med Gravity: Important) Radius: 210px
  // Ring 3 (Outer - Low Gravity: Routine / Aged) Radius: 300px
  const getOrbitTier = (task: Task): { radius: number; tierLabel: string } => {
    if (task.priority === 'urgent') return { radius: 110, tierLabel: 'Orbit Inti (Urgent)' };
    if (task.priority === 'important') return { radius: 195, tierLabel: 'Orbit Tengah (Penting)' };
    return { radius: 280, tierLabel: 'Orbit Luar (Rutin / Backlog)' };
  };

  // Helper for node position on circle
  const getNodePosition = (index: number, total: number, radius: number, offsetAngle: number) => {
    const angleStep = (2 * Math.PI) / (total || 1);
    const angle = angleStep * index + (offsetAngle * Math.PI) / 180;
    const cx = 350;
    const cy = 350;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  };

  // Divide into rings
  const ring1Tasks = activeTasks.filter((t) => t.priority === 'urgent');
  const ring2Tasks = activeTasks.filter((t) => t.priority === 'important');
  const ring3Tasks = activeTasks.filter((t) => t.priority === 'routine');

  // Age in hours for decay calculation
  const getTaskAgeHours = (createdAt: number) => Math.floor((Date.now() - createdAt) / (1000 * 60 * 60));

  if (activeTasks.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 tactile-shadow">
          <Orbit size={36} />
        </div>
        <h2 className="text-3xl font-serif tracking-tight mb-2" style={{ color: 'var(--theme-text)' }}>
          Orbit Kosong
        </h2>
        <p className="font-mono text-sm max-w-md mx-auto" style={{ color: 'var(--theme-muted)' }}>
          Tidak ada massa tugas yang mengorbit saat ini. Tambahkan tugas untuk melihat medan gravitasinya.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 font-mono text-xs text-amber-500 mb-1">
            <Orbit size={14} />
            <span>TIME-GRAVITY ORBIT VIEW</span>
          </div>
          <h2 className="text-2xl font-serif tracking-tight" style={{ color: 'var(--theme-text)' }}>
            Medan Gravitasi & Peluruhan Tugas
          </h2>
          <p className="font-mono text-xs mt-1" style={{ color: 'var(--theme-muted)' }}>
            Tugas prioritas tinggi ditarik mendekati pusat gravitasi. Tugas lama mengalami peluruhan (decay).
          </p>
        </div>

        {/* Orbit Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              sound.playClick();
              setIsRotating(!isRotating);
            }}
            className="px-3 py-1.5 rounded-lg border font-mono text-xs flex items-center gap-1.5 transition-all hover:border-amber-500/50"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)',
              color: 'var(--theme-text)'
            }}
          >
            <Sparkles size={13} className={isRotating ? 'text-amber-400 animate-spin' : ''} />
            <span>{isRotating ? 'Jeda Rotasi' : 'Putar Orbit'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Orbital Canvas (SVG Spatial Simulation) */}
        <div className="lg:col-span-8 flex justify-center">
          <div className="relative w-[340px] h-[340px] sm:w-[680px] sm:h-[680px] select-none">
            <svg 
              viewBox="0 0 700 700" 
              className="w-full h-full overflow-visible"
            >
              {/* Radial gradient glow for center */}
              <defs>
                <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.3" />
                  <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Orbital Circles */}
              <circle cx="350" cy="350" r="110" fill="none" stroke="rgba(245, 158, 11, 0.25)" strokeDasharray="3 4" strokeWidth="1.5" />
              <circle cx="350" cy="350" r="195" fill="none" stroke="rgba(148, 163, 184, 0.18)" strokeDasharray="4 6" strokeWidth="1.2" />
              <circle cx="350" cy="350" r="280" fill="none" stroke="rgba(148, 163, 184, 0.12)" strokeDasharray="6 8" strokeWidth="1" />

              {/* Center Gravitational Core (NOW) */}
              <circle cx="350" cy="350" r="80" fill="url(#centerGlow)" />
              <circle cx="350" cy="350" r="42" fill="var(--theme-card)" stroke="#f59e0b" strokeWidth="2" className="tactile-shadow" />
              <text 
                x="350" 
                y="346" 
                textAnchor="middle" 
                fill="var(--theme-accent)" 
                fontSize="12" 
                fontFamily="ui-monospace, monospace" 
                fontWeight="bold"
              >
                NOW
              </text>
              <text 
                x="350" 
                y="360" 
                textAnchor="middle" 
                fill="var(--theme-muted)" 
                fontSize="10" 
                fontFamily="ui-monospace, monospace"
              >
                {activeTasks.length} TUGAS
              </text>

              {/* Render Nodes for Ring 1 (Urgent) */}
              {ring1Tasks.map((task, idx) => {
                const pos = getNodePosition(idx, ring1Tasks.length, 110, rotationAngle);
                const isSelected = selectedTaskId === task.id;
                const ageHours = getTaskAgeHours(task.createdAt);
                const isDecaying = ageHours >= 48;

                return (
                  <g 
                    key={task.id} 
                    className="cursor-pointer transition-transform hover:scale-125"
                    role="button"
                    tabIndex={0}
                    aria-label={`Pilih tugas: ${task.title}`}
                    onClick={() => selectNode(task.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectNode(task.id);
                      }
                    }}
                  >
                    {/* Gravitational connector line */}
                    <line x1="350" y1="350" x2={pos.x} y2={pos.y} stroke="rgba(245, 158, 11, 0.15)" strokeWidth="1" />
                    
                    {/* Node circle */}
                    <circle 
                      cx={pos.x} 
                      cy={pos.y} 
                      r={isSelected ? 18 : 14} 
                      fill={isDecaying ? '#7f1d1d' : '#f43f5e'} 
                      stroke={isSelected ? '#ffffff' : '#fb7185'} 
                      strokeWidth={isSelected ? 3 : 1.5}
                      className="tactile-shadow"
                    />
                    <text 
                      x={pos.x} 
                      y={pos.y + 4} 
                      textAnchor="middle" 
                      fill="#ffffff" 
                      fontSize="9" 
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {idx + 1}
                    </text>
                    {/* Node label */}
                    <text 
                      x={pos.x} 
                      y={pos.y + 26} 
                      textAnchor="middle" 
                      fill="var(--theme-text)" 
                      fontSize="10" 
                      fontFamily="sans-serif"
                      fontWeight="600"
                      className="pointer-events-none drop-shadow-md"
                    >
                      {task.title.length > 15 ? task.title.slice(0, 13) + '…' : task.title}
                    </text>
                  </g>
                );
              })}

              {/* Render Nodes for Ring 2 (Important) */}
              {ring2Tasks.map((task, idx) => {
                const pos = getNodePosition(idx, ring2Tasks.length, 195, -rotationAngle * 0.7);
                const isSelected = selectedTaskId === task.id;
                const ageHours = getTaskAgeHours(task.createdAt);
                const isDecaying = ageHours >= 48;

                return (
                  <g 
                    key={task.id} 
                    className="cursor-pointer transition-transform hover:scale-125"
                    role="button"
                    tabIndex={0}
                    aria-label={`Pilih tugas: ${task.title}`}
                    onClick={() => selectNode(task.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectNode(task.id);
                      }
                    }}
                  >
                    <circle 
                      cx={pos.x} 
                      cy={pos.y} 
                      r={isSelected ? 16 : 12} 
                      fill={isDecaying ? '#78350f' : '#f59e0b'} 
                      stroke={isSelected ? '#ffffff' : '#fbbf24'} 
                      strokeWidth={isSelected ? 3 : 1.5}
                      className="tactile-shadow"
                    />
                    <text 
                      x={pos.x} 
                      y={pos.y + 24} 
                      textAnchor="middle" 
                      fill="var(--theme-text)" 
                      fontSize="9" 
                      fontFamily="sans-serif"
                      fontWeight="500"
                      className="pointer-events-none"
                    >
                      {task.title.length > 15 ? task.title.slice(0, 13) + '…' : task.title}
                    </text>
                  </g>
                );
              })}

              {/* Render Nodes for Ring 3 (Routine / Backlog) */}
              {ring3Tasks.map((task, idx) => {
                const pos = getNodePosition(idx, ring3Tasks.length, 280, rotationAngle * 0.5);
                const isSelected = selectedTaskId === task.id;
                const ageHours = getTaskAgeHours(task.createdAt);
                const isDecaying = ageHours >= 48;

                return (
                  <g 
                    key={task.id} 
                    className="cursor-pointer transition-transform hover:scale-125"
                    role="button"
                    tabIndex={0}
                    aria-label={`Pilih tugas: ${task.title}`}
                    onClick={() => selectNode(task.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectNode(task.id);
                      }
                    }}
                  >
                    <circle 
                      cx={pos.x} 
                      cy={pos.y} 
                      r={isSelected ? 14 : 10} 
                      fill={isDecaying ? '#334155' : '#64748b'} 
                      stroke={isSelected ? '#ffffff' : '#94a3b8'} 
                      strokeWidth={isSelected ? 2.5 : 1}
                      opacity={isDecaying ? 0.6 : 0.85}
                    />
                    <text 
                      x={pos.x} 
                      y={pos.y + 22} 
                      textAnchor="middle" 
                      fill="var(--theme-muted)"
                      fontSize="9" 
                      fontFamily="sans-serif"
                      className="pointer-events-none"
                    >
                      {task.title.length > 15 ? task.title.slice(0, 13) + '…' : task.title}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Selected Task Inspector Drawer */}
        <div className="lg:col-span-4">
          {selectedTask ? (
            <div className="p-6 rounded-2xl border tactile-shadow-lg transition-all"
              style={{
                backgroundColor: 'var(--theme-card)',
                borderColor: 'var(--theme-border)'
              }}
            >
              <div className="flex items-center justify-between font-mono text-xs mb-3" style={{ color: 'var(--theme-muted)' }}>
                <span>ORBIT INSPECTOR</span>
                <span className="text-amber-500 font-bold">{getOrbitTier(selectedTask).tierLabel}</span>
              </div>

              <h3 className="text-xl font-display font-bold mb-2 leading-snug" style={{ color: 'var(--theme-text)' }}>
                {selectedTask.title}
              </h3>

              {selectedTask.description && (
                <p className="text-sm font-sans mb-4 leading-relaxed" style={{ color: 'var(--theme-muted)' }}>
                  {selectedTask.description}
                </p>
              )}

              {/* Metric stats */}
              <div className="space-y-2 py-3 border-y mb-6 font-mono text-xs" style={{ borderColor: 'var(--theme-border)' }}>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--theme-muted)' }}>Kategori:</span>
                  <span className="font-semibold text-amber-400">{selectedTask.category}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--theme-muted)' }}>Beban Energi:</span>
                  <span className="font-semibold text-amber-400">{selectedTask.energyCost} EP ({selectedTask.energy.toUpperCase()})</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--theme-muted)' }}>Umur di Orbit:</span>
                  <span className={`font-semibold ${getTaskAgeHours(selectedTask.createdAt) >= 48 ? 'text-rose-400' : 'text-slate-300'}`}>
                    {getTaskAgeHours(selectedTask.createdAt)} Jam
                  </span>
                </div>
              </div>

              {/* Decay Warning if aged */}
              {getTaskAgeHours(selectedTask.createdAt) >= 48 && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-start gap-2.5 mb-6 text-xs font-mono text-rose-300">
                  <AlertTriangle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Gravitational Decay:</span> Tugas ini belum tersentuh lebih dari 48 jam. Segera selesaikan sebelum memudar!
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => {
                    sound.playClick();
                    onSelectTaskForFocus(selectedTask.id);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs flex items-center justify-center gap-2 tactile-shadow transition-all"
                >
                  <Layers size={14} />
                  <span>Buka di Focus Deck</span>
                </button>

                <button
                  onClick={() => {
                    sound.playSuccess();
                    onCompleteTask(selectedTask.id);
                    setSelectedTaskId(null);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border font-mono text-xs font-semibold flex items-center justify-center gap-2 hover:bg-emerald-500/15 hover:text-emerald-400 transition-all"
                  style={{
                    borderColor: 'var(--theme-border)',
                    color: 'var(--theme-text)'
                  }}
                >
                  <CheckCircle2 size={14} />
                  <span>Selesaikan Langsung</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-2xl border text-center font-mono text-xs"
              style={{
                backgroundColor: 'var(--theme-card)',
                borderColor: 'var(--theme-border)',
                color: 'var(--theme-muted)'
              }}
            >
              <Orbit size={28} className="mx-auto mb-3 opacity-40 text-amber-500" />
              <p className="font-semibold mb-1" style={{ color: 'var(--theme-text)' }}>Pilih Node Tugas di Orbit</p>
              <p>Klik titik di sistem orbit untuk memeriksa gravitasi dan peluruhan tugas.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
