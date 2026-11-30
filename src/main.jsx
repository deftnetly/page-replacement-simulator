import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ChevronRight, Cpu, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun, X } from 'lucide-react';
import { simulate } from './algorithms.js';
import Belady from './Belady.jsx';
import Comparison from './Comparison.jsx';
import Dashboard from './Dashboard.jsx';
import { ALGORITHM_BY_ID, BENCHMARK, DEFAULT_CONFIG } from './data.js';
import History from './History.jsx';
import { About, Learn } from './Resources.jsx';
import Simulator from './Simulator.jsx';
import { HISTORY_KEY, makeRecord, newRunId, readHistory, writeStorage } from './storage.js';
import { NAVIGATION } from './ui.jsx';
import './styles.css';

const ROUTES = Object.fromEntries(NAVIGATION.flatMap(({ items }) => items.map(({ id, label }) => [id, label])));
const INITIAL_COMPARISON = { reference: BENCHMARK, frames: 3 };

function currentRoute() {
  const [page, algorithm] = window.location.hash.slice(1).split('/');
  return { page: Object.hasOwn(ROUTES, page) ? page : 'dashboard', algorithm: Object.hasOwn(ALGORITHM_BY_ID, algorithm) ? algorithm : undefined };
}

function App() {
  const [route, setRoute] = useState(currentRoute);
  const [theme, setTheme] = useState(document.documentElement.dataset.theme);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [run, setRun] = useState(null);
  const [position, setPosition] = useState(0);
  const [comparison, setComparison] = useState(INITIAL_COMPARISON);
  const [history, setHistory] = useState(readHistory);
  const [storageWarning, setStorageWarning] = useState(false);
  const historyRef = useRef(history);
  const completed = useRef(new Set(history.map(({ id }) => id)));
  const main = useRef(null);
  const mobileToggle = useRef(null);
  const { page, algorithm } = route;

  useEffect(() => {
    function changePage() {
      setRoute(currentRoute());
      setMobileOpen(false);
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
    window.addEventListener('hashchange', changePage);
    return () => window.removeEventListener('hashchange', changePage);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#111522' : '#f6f7fb';
    try { localStorage.setItem('memory-lab-theme', theme); } catch { /* Theme stays active for this visit. */ }
  }, [theme]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    function closeOnEscape(event) {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        mobileToggle.current?.focus();
      }
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileOpen]);

  const changeHistory = useCallback((next) => {
    historyRef.current = next;
    setHistory(next);
    setStorageWarning(!writeStorage(HISTORY_KEY, next));
  }, []);

  const complete = useCallback((finishedRun) => {
    if (completed.current.has(finishedRun.id)) return;
    completed.current.add(finishedRun.id);
    changeHistory([makeRecord(finishedRun), ...historyRef.current]);
  }, [changeHistory]);

  function start(reference, frames, algorithms) {
    const results = algorithms.map((id) => simulate(reference, frames, id));
    setPosition(0);
    setRun({ id: newRunId(), reference, frames, results });
    setComparison({ reference, frames });
  }

  function rerun(record) {
    const algorithms = record.results.map((result) => result.algorithm);
    setConfig({ reference: record.reference.join(', '), frames: String(record.frames), algorithm: algorithms.length === 1 ? algorithms[0] : 'all' });
    start(record.reference, record.frames, algorithms);
    window.location.hash = 'simulator';
  }

  function compareRecord(record) {
    setComparison({ reference: record.reference, frames: record.frames });
    window.location.hash = 'comparison';
  }

  return <div className={`app-shell ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
    <a className="skip-link" href="#main-content" onClick={(event) => { event.preventDefault(); main.current?.focus(); }}>Skip to content</a>
    {mobileOpen && <div className="nav-backdrop" onClick={() => setMobileOpen(false)} />}
    <aside className="sidebar" id="sidebar">
      <div className="sidebar-top">
        <a className="brand" href="#dashboard" aria-label="Memory Lab dashboard" onClick={() => setMobileOpen(false)}><span className="brand-icon"><Cpu size={23} /></span><span className="brand-text"><strong>Memory Lab</strong><small>Operating Systems</small></span></a>
        <button className="icon-button mobile-close" type="button" onClick={() => { setMobileOpen(false); mobileToggle.current?.focus(); }} aria-label="Close navigation"><X size={22} /></button>
      </div>
      <nav aria-label="Main navigation">{NAVIGATION.map(({ section, items }) => <div className="nav-group" key={section}>
        <p>{section}</p>
        {items.map(({ id, label, icon: Icon }) => <a key={id} className="nav-item" href={`#${id}`} aria-current={page === id ? 'page' : undefined} aria-label={label} title={collapsed ? label : undefined} onClick={() => setMobileOpen(false)}><Icon size={19} /><span>{label}</span></a>)}
      </div>)}</nav>
      <div className="sidebar-footer"><button className="icon-button collapse-button" type="button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-controls="sidebar" aria-expanded={!collapsed}>
        {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />} <span>Collapse sidebar</span>
      </button></div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <div className="breadcrumb"><button ref={mobileToggle} type="button" className="icon-button mobile-menu" aria-label="Open navigation" aria-controls="sidebar" aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}><Menu size={23} /></button><span>Memory Lab</span><ChevronRight size={15} /><strong>{ROUTES[page]}</strong></div>
        <button className="icon-button theme-button" type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>{theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</button>
      </header>
      <main className="content" id="main-content" tabIndex={-1} ref={main}>
        {page === 'dashboard' && <Dashboard history={history} onCompare={compareRecord} />}
        {page === 'simulator' && <Simulator config={config} setConfig={setConfig} run={run} position={position} setPosition={setPosition} onRun={start} onReset={() => { setRun(null); setPosition(0); }} onComplete={complete} />}
        {page === 'comparison' && <Comparison settings={comparison} setSettings={setComparison} onComplete={complete} />}
        {page === 'belady' && <Belady />}
        {page === 'history' && <History records={history} storageWarning={storageWarning} onRerun={rerun} onDelete={(id) => changeHistory(historyRef.current.filter((record) => record.id !== id))} onClear={() => changeHistory([])} />}
        {page === 'learn' && <Learn focusAlgorithm={algorithm} />}
        {page === 'about' && <About />}
      </main>
    </div>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
