import { ArrowLeft, Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <main className="not-found"><span className="brand-mark"><Leaf size={20} /></span><p className="eyebrow">A little off the trail</p><h1>404</h1><p>We couldn’t find that page. Let’s get you back to your day.</p><Link className="button-primary" to="/"><ArrowLeft size={17} /> Back to HabitTrail</Link></main>;
}
