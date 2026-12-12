import { CalendarDays, Check, Leaf, LogOut, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../api/client.js';
import HabitCard from '../components/HabitCard.jsx';
import NewHabitForm from '../components/NewHabitForm.jsx';
import Toast from '../components/Toast.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function dateLabel() { return new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date()); }

export default function Dashboard() {
  const { token, user, loading: authLoading, signOut } = useAuth();
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busyIds, setBusyIds] = useState([]);
  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => { setToast({ message, type }); window.setTimeout(() => setToast(null), 3200); }, []);

  const loadHabits = useCallback(async () => {
    setLoading(true);
    try { setHabits(await api('/habits', { token })); } catch (error) { showToast(error.message, 'error'); } finally { setLoading(false); }
  }, [token, showToast]);
  useEffect(() => { if (token) loadHabits(); }, [token, loadHabits]);
  const completed = useMemo(() => habits.filter((habit) => habit.doneToday).length, [habits]);
  const percent = habits.length ? Math.round((completed / habits.length) * 100) : 0;

  async function toggle(habit) {
    const wasDone = habit.doneToday;
    const currentDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    setBusyIds((ids) => [...ids, habit._id]);
    setHabits((items) => items.map((item) => item._id === habit._id ? { ...item, doneToday: !wasDone, currentStreak: Math.max(0, item.currentStreak + (wasDone ? -1 : 1)) } : item));
    try {
      await api(`/habits/${habit._id}/logs${wasDone ? `/${currentDate}` : ''}`, { token, method: wasDone ? 'DELETE' : 'POST' });
    } catch (error) {
      setHabits((items) => items.map((item) => item._id === habit._id ? habit : item)); showToast(error.message, 'error');
      setBusyIds((ids) => ids.filter((id) => id !== habit._id));
      return;
    }
    try { setHabits(await api('/habits', { token })); } catch (error) { showToast(`Check-in saved. ${error.message}`, 'error'); }
    finally { setBusyIds((ids) => ids.filter((id) => id !== habit._id)); }
  }
  async function createHabit(data) {
    setCreating(true);
    try { await api('/habits', { token, method: 'POST', body: JSON.stringify(data) }); await loadHabits(); showToast('A new habit is on your trail.'); }
    catch (error) { showToast(error.message, 'error'); throw error; } finally { setCreating(false); }
  }
  async function deleteHabit(id) {
    const removed = habits.find((h) => h._id === id);
    setHabits((items) => items.filter((h) => h._id !== id));
    try { await api(`/habits/${id}`, { token, method: 'DELETE' }); showToast('Habit removed.'); }
    catch (error) { setHabits((items) => [...items, removed]); showToast(error.message, 'error'); }
  }

  if (authLoading) return <div className="screen-loading"><span className="spinner" /> Getting your trail ready…</div>;
  if (!user) return <Navigate to="/login" replace />;
  const firstName = user.name.trim().split(/\s+/)[0];
  return <div className="dashboard-shell">
    <header className="topbar"><a href="/" className="brand"><span className="brand-mark"><Leaf size={19} /></span> HabitTrail</a><div className="topbar-right"><span className="user-avatar">{firstName.charAt(0).toUpperCase()}</span><span className="user-name">{firstName}</span><button className="signout-button" onClick={signOut} aria-label="Sign out"><LogOut size={17} /><span>Sign out</span></button></div></header>
    <main className="dashboard-main"><section className="welcome-row"><div><p className="eyebrow"><CalendarDays size={14} /> {dateLabel()}</p><h1>Good day, {firstName}<span className="wave">✳</span></h1><p className="welcome-caption">Every small promise you keep is a step forward.</p></div><div className="daily-note"><Sparkles size={17} /><span>Show up for today.<br /><strong>That’s enough.</strong></span></div></section>
      <section className="progress-panel"><div className="progress-heading"><div><span className="section-kicker">YOUR DAILY RHYTHM</span><h2>{habits.length ? `${completed} of ${habits.length} done today` : 'Your day, at your pace'}</h2></div><span className="progress-count">{percent}<small>%</small></span></div><div className="progress-track"><div className="progress-fill" style={{ width: `${percent}%` }} /></div><p>{habits.length ? percent === 100 ? 'You showed up for every habit today. Lovely work.' : 'There’s no rush. One at a time.' : 'A steady rhythm starts with one small thing.'}</p></section>
      <section className="habits-section"><div className="section-heading"><div><span className="section-kicker">THE LITTLE THINGS</span><h2>Today’s habits</h2></div>{habits.length > 0 && <span className="habit-total">{habits.length} {habits.length === 1 ? 'habit' : 'habits'}</span>}</div>
        {loading ? <div className="loading-state"><span className="spinner" /> Gathering your habits…</div> : <div className="habit-list">{habits.map((habit) => <HabitCard key={habit._id} habit={habit} onToggle={toggle} onDelete={deleteHabit} busy={busyIds.includes(habit._id)} />)}</div>}
        {!loading && habits.length === 0 && <div className="empty-state"><div className="empty-illustration"><Leaf size={28} /></div><h3>A fresh page, just for you.</h3><p>Choose one small habit you’d like to return to each day. There’s no perfect place to start.</p></div>}
        {!loading && <NewHabitForm onCreate={createHabit} submitting={creating} />}
      </section>
      <footer className="dashboard-footer"><span><Check size={14} /> Progress over perfection</span><span>Take it one day at a time <span className="footer-star">✳</span></span></footer>
    </main><Toast toast={toast} onClose={() => setToast(null)} />
  </div>;
}
