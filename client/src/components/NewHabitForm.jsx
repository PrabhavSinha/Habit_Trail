import { Plus, X } from 'lucide-react';
import { useState } from 'react';

export default function NewHabitForm({ onCreate, submitting }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  async function submit(event) {
    event.preventDefault();
    if (!name.trim()) return;
    try {
      await onCreate({ name: name.trim(), description: description.trim() });
      setName(''); setDescription(''); setOpen(false);
    } catch { /* Keep the form open so the user can retry. */ }
  }
  if (!open) return <button className="new-habit-trigger" onClick={() => setOpen(true)}><span><Plus size={19} /></span> Add a new habit</button>;
  return <form className="new-habit-form" onSubmit={submit}>
    <div className="form-topline"><strong>Start a new habit</strong><button type="button" className="icon-button" onClick={() => setOpen(false)} aria-label="Close form"><X size={18} /></button></div>
    <label>Habit name<input autoFocus maxLength={60} required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Read for 20 minutes" /></label>
    <label>Why it matters <span className="optional">optional</span><textarea maxLength={200} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A little context for future you" /></label>
    <div className="form-actions"><button type="button" className="button-quiet" onClick={() => setOpen(false)}>Cancel</button><button className="button-primary" disabled={submitting || !name.trim()}>{submitting ? 'Saving…' : 'Create habit'}</button></div>
  </form>;
}
