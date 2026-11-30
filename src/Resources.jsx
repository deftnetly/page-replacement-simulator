import { useEffect, useRef } from 'react';
import { Cpu, TrendingUp } from 'lucide-react';
import { ALGORITHMS, GLOSSARY } from './data.js';
import { AlgorithmIcon, PageHeading } from './ui.jsx';

export function Learn({ focusAlgorithm }) {
  const focused = useRef(null);
  useEffect(() => {
    const target = focused.current;
    if (!target) return undefined;
    const frame = requestAnimationFrame(() => {
      target.scrollIntoView({ block: 'start' });
      target.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [focusAlgorithm]);

  return <>
    <PageHeading title="Learn Algorithms" description="Understand how pages move between virtual memory and physical RAM." />
    <section className="card padded"><div className="section-heading compact"><div><h2>Virtual memory glossary</h2><p>Six concepts to know before running a simulation.</p></div></div>
      <dl className="glossary">{GLOSSARY.map(([term, definition]) => <div key={term}><dt>{term}</dt><dd>{definition}</dd></div>)}</dl>
    </section>
    <section className="learning-section" aria-labelledby="policies"><div className="section-heading"><div><h2 id="policies">Replacement policies</h2><p>Each policy chooses a victim only when a fault occurs and all frames are full.</p></div></div>
      {ALGORITHMS.map((algorithm) => <article className="card padded learning-card" key={algorithm.id} ref={focusAlgorithm === algorithm.id ? focused : null} tabIndex={-1}>
        <div className="learning-heading"><AlgorithmIcon algorithm={algorithm.id} /><div><h3>{algorithm.name} ({algorithm.label})</h3><p>{algorithm.summary}</p></div></div>
        <div className="learning-example"><strong>Example</strong><p>{algorithm.example}</p></div>
        <dl className="learning-tradeoffs"><div><dt>Advantage</dt><dd>{algorithm.advantage}</dd></div><div><dt>Disadvantage</dt><dd>{algorithm.disadvantage}</dd></div><div><dt>Real-world limitation</dt><dd>{algorithm.limitation}</dd></div></dl>
      </article>)}
    </section>
    <section className="card padded"><span className="icon-tile optimal"><TrendingUp size={20} /></span><h2>Belady’s Anomaly</h2><p className="muted">For some request sequences, increasing the number of frames causes FIFO to incur more faults. The classic example lets you follow both memory sizes one step at a time.</p><a className="text-link" href="#belady">Open the anomaly experiment</a></section>
  </>;
}

const GROUP_MEMBERS = [
  'Batain, Harvey C.',
  'Cao, Charles Adrian R.',
  'Medina, Mark Laurence E.',
  'Ramirez, John Wayne D.',
  'Tulali, Sean Lestat T.',
];
const PROJECT_DETAILS = [
  ['Section', 'BSCS 4-YA-1'],
  ['Professor', 'Ms. Julie Pecho'],
  ['University', 'Our Lady of Fatima University - Laguna Campus'],
  ['Academic year', '4th year'],
];

export function About() {
  return <>
    <PageHeading title="About System" description="Project information for the Operating Systems final project." />
    <section className="card padded"><span className="icon-tile fifo"><Cpu size={22} /></span><h2>Page Replacement Algorithm Simulator</h2><p className="muted">An interactive web-based educational simulator that demonstrates and compares page replacement algorithms used in virtual memory management.</p>
      <dl className="project-meta"><div><dt>Subject</dt><dd>Operating Systems</dd></div><div><dt>Project type</dt><dd>Final Project</dd></div></dl>
    </section>
    <section className="card padded" aria-labelledby="project-details-title">
      <h2 id="project-details-title" className="section-heading">Project details</h2>
      <dl className="project-details">
        <div className="project-members">
          <dt>Group members</dt>
          <dd><ul>{GROUP_MEMBERS.map((member) => <li key={member}>{member}</li>)}</ul></dd>
        </div>
        {PROJECT_DETAILS.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </section>
  </>;
}
