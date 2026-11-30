import { useMemo, useState } from 'react';
import { Play, Trophy } from 'lucide-react';
import { compare, parseFrames, parseReference, rankResults, simulate } from './algorithms.js';
import { BarChart, FaultLineChart } from './Charts.jsx';
import { ALGORITHMS, ALGORITHM_BY_ID } from './data.js';
import { newRunId } from './storage.js';
import { ErrorMessage, PageHeading, Percent } from './ui.jsx';

export function ResultsTable({ results, total }) {
  const hasRanking = results.length > 1;
  const ranked = hasRanking ? rankResults(results) : results;
  return <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable algorithm results table"><table className="data-table results-table">
    <thead><tr><th scope="col">Algorithm</th><th scope="col">References</th><th scope="col">Hits</th><th scope="col">Faults</th><th scope="col">Hit rate</th><th scope="col">Fault rate</th><th scope="col">Replacements</th>{hasRanking && <th scope="col">Rank</th>}</tr></thead>
    <tbody>{ranked.map((result) => <tr key={result.algorithm}>
      <th scope="row"><span className={`table-algorithm ${result.algorithm}`}><i />{ALGORITHM_BY_ID[result.algorithm].label}</span>{result.rank === 1 && <span className="best-badge"><Trophy size={13} />{result.tied ? 'Best performer (tie)' : 'Best performer'}</span>}</th>
      <td>{total}</td><td>{result.hits}</td><td>{result.faults}</td><td><Percent value={result.hitRate} /></td><td><Percent value={result.faultRate} /></td><td>{result.replacements}</td>{hasRanking && <td>{result.rank}{result.tied ? ' (tie)' : ''}</td>}
    </tr>)}</tbody>
  </table></div>;
}

export default function Comparison({ settings, setSettings, onComplete }) {
  const [input, setInput] = useState(() => settings.reference.join(', '));
  const [frames, setFrames] = useState(() => String(settings.frames));
  const [error, setError] = useState('');
  const results = useMemo(() => compare(settings.reference, settings.frames), [settings]);
  const series = useMemo(() => ALGORITHMS.map(({ id }) => ({
    id,
    values: Array.from({ length: 10 }, (_, index) => simulate(settings.reference, index + 1, id, { recordSteps: false }).faults),
  })), [settings.reference]);
  const chartRows = (key) => results.map((result) => ({ key: result.algorithm, label: ALGORITHM_BY_ID[result.algorithm].label, value: result[key], tone: result.algorithm }));

  function submit(event) {
    event.preventDefault();
    try {
      const reference = parseReference(input);
      const frameCount = parseFrames(frames);
      const next = { reference, frames: frameCount };
      setSettings(next);
      onComplete({ ...next, id: newRunId(), results: compare(reference, frameCount) });
      setError('');
    } catch (issue) {
      setError(issue.message);
    }
  }

  return <>
    <PageHeading title="Algorithm Comparison" description="Compare FIFO, LRU, and Optimal on the same workload." />
    <section className="card padded"><div className="section-heading compact"><div><h2>Comparison setup</h2><p>Use the benchmark or enter a reference string of your own.</p></div></div>
      <form onSubmit={submit} noValidate><div className="form-grid comparison-fields">
        <label className="field">Reference string<textarea rows="2" value={input} onChange={(event) => { setInput(event.target.value); setError(''); }} /></label>
        <label className="field">Memory frames<input type="number" min="1" max="10" step="1" value={frames} onChange={(event) => { setFrames(event.target.value); setError(''); }} /></label>
        <button className="button primary" type="submit"><Play size={16} /> Run Comparison</button>
      </div><ErrorMessage>{error}</ErrorMessage></form>
    </section>
    <section className="card padded"><div className="section-heading compact"><div><h2>Performance ranking</h2><p>{settings.reference.length} references · {settings.frames} {settings.frames === 1 ? 'frame' : 'frames'} · Ranked by fewest page faults</p></div></div><ResultsTable results={results} total={settings.reference.length} /></section>
    <div className="chart-grid">
      <BarChart title="Page fault comparison" rows={chartRows('faults')} />
      <BarChart title="Page hit comparison" rows={chartRows('hits')} />
      <BarChart title="Hit rate comparison" rows={chartRows('hitRate')} max={100} percent />
    </div>
    <FaultLineChart series={series} />
  </>;
}
