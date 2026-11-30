import { Activity, BookOpen, Clock3, Cpu, Layers3, Play } from 'lucide-react';
import { ALGORITHMS, ALGORITHM_BY_ID } from './data.js';
import { formatDate } from './storage.js';
import { AlgorithmIcon, EmptyState, PageHeading } from './ui.jsx';

function MemoryDiagram() {
  return <div className="hero-diagram" aria-label="Example showing page 2 loaded into one of three RAM frames" role="img">
    <div className="diagram-request"><span>CPU REQUEST</span><b>PAGE 2</b></div>
    <div className="diagram-connector" />
    <div className="diagram-memory"><span>PHYSICAL MEMORY</span><div className="diagram-slots">
      <div><strong>7</strong><small>F1</small></div><div className="diagram-current"><strong>2</strong><small>F2</small></div><div><strong>1</strong><small>F3</small></div>
    </div></div>
  </div>;
}

function Metric({ icon: Icon, label, value, detail, tone }) {
  return <article className="card dashboard-metric"><span className={`icon-tile ${tone}`}><Icon size={20} /></span><div><p>{label}</p><strong>{value}</strong><small>{detail}</small></div></article>;
}

export default function Dashboard({ history, onCompare }) {
  const latest = history[0];
  const latestComparison = history.find(({ results }) => results.length === ALGORITHMS.length);
  const lastResult = latest?.results[0];
  return <>
    <PageHeading title="Dashboard" description="Explore how operating systems decide which pages stay in memory." />
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-content">
        <div className="hero-label"><Cpu size={16} /> Operating Systems Lab</div>
        <h2 id="hero-title">Page Replacement<br />Algorithm Simulator</h2>
        <p>See how FIFO, LRU, and Optimal handle the same page requests, one memory frame at a time.</p>
        <div className="hero-actions"><a className="button primary" href="#simulator"><Play size={16} fill="currentColor" /> Start simulation</a><a className="button hero-secondary" href="#learn"><BookOpen size={17} /> Learn algorithms</a></div>
      </div>
      <MemoryDiagram />
    </section>

    <section className="metric-grid" aria-label="Simulator overview">
      <Metric icon={Layers3} label="Available algorithms" value={ALGORITHMS.length} detail="FIFO, LRU, and Optimal" tone="fifo" />
      <Metric icon={Activity} label="Total simulations" value={history.length.toLocaleString()} detail="Saved completed runs" tone="lru" />
      <Metric icon={Clock3} label="Last simulation" tone="optimal" value={latest ? (latest.results.length === 1 ? ALGORITHM_BY_ID[lastResult.algorithm].label : 'All algorithms') : '—'} detail={latest ? `${latest.results.map(({ algorithm, faults }) => `${ALGORITHM_BY_ID[algorithm].label} ${faults}`).join(' · ')} faults` : 'No simulations yet'} />
    </section>

    <section aria-labelledby="algorithm-heading">
      <div className="section-heading"><div><h2 id="algorithm-heading">Page replacement algorithms</h2><p>Three strategies for deciding what to replace when memory is full.</p></div></div>
      <div className="algorithm-grid">
        {ALGORITHMS.map((algorithm) => <article className={`card algorithm-card ${algorithm.id}`} key={algorithm.id}>
          <AlgorithmIcon algorithm={algorithm.id} />
          <h3>{algorithm.label} <span>{algorithm.name}</span></h3>
          <p>{algorithm.summary}</p>
          <a className="text-link" href={`#learn/${algorithm.id}`}>Learn about {algorithm.label}</a>
        </article>)}
      </div>
    </section>

    <div className="dashboard-lower">
      <section className="card padded" aria-labelledby="latest-comparison">
        <div className="section-heading compact"><div><h2 id="latest-comparison">Latest comparison</h2><p>{latestComparison ? `${latestComparison.frames} frames · ${formatDate(latestComparison.date)}` : 'Page faults from your latest completed comparison.'}</p></div></div>
        {latestComparison ? <>
          <div className="mini-comparison">{latestComparison.results.map((result) => <div key={result.algorithm}><span>{ALGORITHM_BY_ID[result.algorithm].label}</span><div className="mini-track"><span className={result.algorithm} style={{ width: `${result.faultRate}%` }} /></div><strong>{result.faults}</strong></div>)}</div>
          <button type="button" className="text-link" onClick={() => onCompare(latestComparison)}>View comparison</button>
        </> : <EmptyState icon={Activity} title="No comparisons yet" action={<a className="text-link" href="#comparison">Compare algorithms</a>}>Run all three algorithms to see how they perform.</EmptyState>}
      </section>
      <section className="card padded" aria-labelledby="virtual-memory">
        <span className="icon-tile fifo"><Cpu size={20} /></span><h2 id="virtual-memory">Virtual memory in practice</h2>
        <p className="muted">Programs work with pages. Physical memory has a limited number of frames to hold them. When a requested page is missing and all frames are occupied, the operating system chooses a page to evict.</p>
        <a className="text-link" href="#learn">Read the memory glossary</a>
      </section>
    </div>
  </>;
}
