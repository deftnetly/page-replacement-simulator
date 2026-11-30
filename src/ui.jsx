import { ArrowDownToLine, BookOpen, Clock3, Cpu, Gauge, Layers3, LayoutDashboard, ListOrdered, Play, Target, TrendingUp } from 'lucide-react';

export const ALGORITHM_ICON = { fifo: ListOrdered, lru: Clock3, optimal: Target };

export const NAVIGATION = [
  { section: 'Workspace', items: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'simulator', label: 'Simulator', icon: Play },
    { id: 'comparison', label: 'Algorithm Comparison', icon: Gauge },
    { id: 'belady', label: 'Belady’s Anomaly', icon: TrendingUp },
    { id: 'history', label: 'Simulation History', icon: Clock3 },
  ] },
  { section: 'Resources', items: [
    { id: 'learn', label: 'Learn Algorithms', icon: BookOpen },
    { id: 'about', label: 'About System', icon: Cpu },
  ] },
];

export function PageHeading({ title, description, action }) {
  return <header className="page-heading"><div><h1>{title}</h1><p>{description}</p></div>{action}</header>;
}

export function EmptyState({ icon: Icon = Layers3, title, children, action }) {
  return <div className="empty-state"><span className="icon-tile"><Icon size={23} /></span><h3>{title}</h3><p>{children}</p>{action}</div>;
}

export function ErrorMessage({ children }) {
  return children ? <p className="form-error" role="alert">{children}</p> : null;
}

export function AlgorithmIcon({ algorithm }) {
  const Icon = ALGORITHM_ICON[algorithm];
  return <span className={`icon-tile ${algorithm}`}><Icon size={20} aria-hidden="true" /></span>;
}

export function DownloadButton({ children = 'Export CSV', ...props }) {
  return <button type="button" className="button secondary" {...props}><ArrowDownToLine size={17} />{children}</button>;
}

export function Percent({ value }) {
  return `${value.toFixed(2)}%`;
}
