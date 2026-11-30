import { useEffect, useRef, useState } from 'react';
import { Cpu, Save, TrendingUp } from 'lucide-react';
import { ALGORITHMS, GLOSSARY } from './data.js';
import { readStorage, writeStorage } from './storage.js';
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

const PROJECT_FIELDS = [
  ['members', 'Group members', 'Enter group member names'], ['section', 'Section', 'Enter section'],
  ['professor', 'Professor', 'Enter professor’s name'], ['university', 'University', 'Enter university'],
  ['year', 'Academic year', 'Enter academic year'],
];
const PROJECT_DEFAULTS = {
  members: [
    'Batain, Harvey C.',
    'Cao, Charles Adrian R.',
    'Medina, Mark Laurence E.',
    'Ramirez, John Wayne D.',
    'Tulali, Sean Lestat T.',
  ].join('\n'),
  section: 'BSCS 4-YA-1',
  professor: 'Ms. Julie Pecho',
  university: 'Our Lady of Fatima University - Laguna Campus',
  year: '4th year',
};
const ABOUT_KEY = 'memory-lab-project-v1';

export function About() {
  const [fields, setFields] = useState(() => {
    const stored = readStorage(ABOUT_KEY, {});
    return Object.fromEntries(PROJECT_FIELDS.map(([key]) => [key, typeof stored?.[key] === 'string' && stored[key].trim() ? stored[key] : PROJECT_DEFAULTS[key]]));
  });
  const [message, setMessage] = useState('');
  function save(event) {
    event.preventDefault();
    setMessage(writeStorage(ABOUT_KEY, fields) ? 'Project details saved in this browser.' : 'Browser storage is unavailable. Project details could not be saved.');
  }

  return <>
    <PageHeading title="About System" description="Project information for the Operating Systems final project." />
    <section className="card padded"><span className="icon-tile fifo"><Cpu size={22} /></span><h2>Page Replacement Algorithm Simulator</h2><p className="muted">An interactive web-based educational simulator that demonstrates and compares page replacement algorithms used in virtual memory management.</p>
      <dl className="project-meta"><div><dt>Subject</dt><dd>Operating Systems</dd></div><div><dt>Project type</dt><dd>Final Project</dd></div></dl>
    </section>
    <section className="card padded"><div className="section-heading compact"><div><h2>Project details</h2></div></div>
      <form onSubmit={save}><div className="form-grid project-fields">{PROJECT_FIELDS.map(([key, label, placeholder]) => <label className={`field ${key === 'members' ? 'field-full' : ''}`} key={key}>{label}{key === 'members'
        ? <textarea rows="6" value={fields[key]} placeholder={placeholder} onChange={(event) => { setFields({ ...fields, [key]: event.target.value }); setMessage(''); }} />
        : <input value={fields[key]} placeholder={placeholder} onChange={(event) => { setFields({ ...fields, [key]: event.target.value }); setMessage(''); }} />}</label>)}</div>
        <div className="button-row setup-actions"><button type="submit" className="button primary"><Save size={17} /> Save project details</button>{message && <p className="muted" role="status">{message}</p>}</div>
      </form>
    </section>
  </>;
}
