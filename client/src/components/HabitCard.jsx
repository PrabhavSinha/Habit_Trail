import { Check, Flame, MoreHorizontal, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function HabitCard({ habit, onToggle, onDelete, busy }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const confirmDelete = () => {
    setMenuOpen(false);
    if (window.confirm(`Delete “${habit.name}” and its check-in history?`)) onDelete(habit._id);
  };
  return <article className={`habit-card ${habit.doneToday ? 'habit-card-done' : ''}`}>
    <button className={`check-button ${habit.doneToday ? 'is-checked' : ''}`} onClick={() => onToggle(habit)} disabled={busy} aria-label={habit.doneToday ? `Undo ${habit.name} check-in` : `Mark ${habit.name} done`} aria-pressed={habit.doneToday}>
      {habit.doneToday && <Check size={20} strokeWidth={2.5} />}
    </button>
    <div className="habit-copy"><h3>{habit.name}</h3>{habit.description && <p>{habit.description}</p>}
      <div className="habit-metrics"><span className={habit.currentStreak ? 'metric-hot' : ''}><Flame size={15} /> {habit.currentStreak} day streak</span><span>{habit.longestStreak} best</span></div>
    </div>
    <div className="habit-menu-wrap"><button className="icon-button" aria-label={`Options for ${habit.name}`} onClick={() => setMenuOpen((open) => !open)}><MoreHorizontal size={20} /></button>
      {menuOpen && <div className="habit-menu"><button onClick={confirmDelete}><Trash2 size={15} /> Delete habit</button></div>}
    </div>
  </article>;
}
