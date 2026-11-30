import { useMemo, useState } from 'react';
import { Check, Play, RotateCcw, TriangleAlert } from 'lucide-react';
import { parseFrames, parseReference, simulate } from './algorithms.js';
import { BarChart } from './Charts.jsx';
import { ALGORITHMS, ALGORITHM_BY_ID, BELADY } from './data.js';
import { FrameTable, StateLegend } from './Memory.jsx';
import { ErrorMessage, PageHeading } from './ui.jsx';

const EXAMPLE = { reference: BELADY, smaller: 3, larger: 4 };

export default function Belady() {
  const [experiment, setExperiment] = useState(EXAMPLE);
  const [input, setInput] = useState(BELADY.join(', '));
  const [small, setSmall] = useState('3');
  const [large, setLarge] = useState('4');
  const [algorithm, setAlgorithm] = useState('fifo');
  const [position, setPosition] = useState(0);
  const [error, setError] = useState('');
  const { reference, smaller, larger } = experiment;
  const first = useMemo(() => simulate(reference, smaller, algorithm), [reference, smaller, algorithm]);
  const second = useMemo(() => simulate(reference, larger, algorithm), [reference, larger, algorithm]);
  const delta = second.faults - first.faults;

  function submit(event) {
    event.preventDefault();
    try {
      const next = { reference: parseReference(input), smaller: parseFrames(small), larger: parseFrames(large) };
      if (next.smaller >= next.larger) throw new Error('The larger frame count must be greater than the smaller frame count.');
      setExperiment(next);
      setPosition(0);
      setError('');
    } catch (issue) {
      setError(issue.message);
    }
  }
  function reset() {
    setExperiment(EXAMPLE);
    setInput(BELADY.join(', '));
    setSmall('3');
    setLarge('4');
    setAlgorithm('fifo');
    setPosition(0);
    setError('');
  }

  return <>
    <PageHeading title="Belady’s Anomaly" description="See how adding memory can sometimes cause more page faults under FIFO." />
    <section className="card padded"><div className="section-heading compact"><div><h2>Experiment setup</h2><p>Run the same requests with two different memory sizes.</p></div></div><form onSubmit={submit} noValidate>
      <div className="form-grid anomaly-fields">
        <label className="field field-full">Reference string<textarea rows="2" value={input} onChange={(event) => { setInput(event.target.value); setError(''); }} /></label>
        <label className="field">Smaller frame count<input type="number" min="1" max="10" step="1" value={small} onChange={(event) => { setSmall(event.target.value); setError(''); }} /></label>
        <label className="field">Larger frame count<input type="number" min="1" max="10" step="1" value={large} onChange={(event) => { setLarge(event.target.value); setError(''); }} /></label>
        <label className="field">Algorithm<select value={algorithm} onChange={(event) => setAlgorithm(event.target.value)}>{ALGORITHMS.map(({ id, label, name }) => <option key={id} value={id}>{id === 'optimal' ? name : label}</option>)}</select></label>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      <div className="button-row setup-actions"><button className="button primary" type="submit"><Play size={17} /> Run experiment</button><button className="button secondary" type="button" onClick={reset}><RotateCcw size={17} /> Restore classic example</button></div>
    </form></section>
    <div className={`anomaly-banner ${delta > 0 ? 'detected' : 'undetected'}`} role="status">
      {delta > 0 ? <TriangleAlert size={22} /> : <Check size={22} />}
      <div><strong>{delta > 0 ? 'Anomaly detected' : 'No anomaly detected'}</strong><p>{ALGORITHM_BY_ID[algorithm].name} produced {first.faults} {first.faults === 1 ? 'fault' : 'faults'} with {smaller} {smaller === 1 ? 'frame' : 'frames'} and {second.faults} with {larger} frames.</p></div>
    </div>
    <div className="anomaly-table-grid">{[[smaller, first], [larger, second]].map(([frames, result]) => <section className="card padded" key={`${algorithm}-${frames}`}>
      <div className="section-heading compact"><div><h2>{frames} {frames === 1 ? 'frame' : 'frames'}</h2><p>{result.faults} page {result.faults === 1 ? 'fault' : 'faults'} · {result.hits} page {result.hits === 1 ? 'hit' : 'hits'}</p></div></div>
      <FrameTable result={result} frameCount={frames} position={position} onSeek={setPosition} />
      {position > 0 && <p className="table-decision">{result.steps[position - 1].explanation}</p>}
    </section>)}</div>
    <StateLegend />
    <div className="dashboard-lower">
      <BarChart title="Page faults by memory size" rows={[{ key: 'small', label: `${smaller} ${smaller === 1 ? 'frame' : 'frames'}`, value: first.faults, tone: 'fifo' }, { key: 'large', label: `${larger} frames`, value: second.faults, tone: delta > 0 ? 'warning' : 'optimal' }]} />
      <section className="card padded"><h2>Why more frames can hurt FIFO</h2><p className="muted">Adding a frame changes when FIFO fills memory and starts evicting pages. That changes the queue order, so the larger memory can evict pages shortly before they are requested again.</p><h3>Why LRU and Optimal avoid the anomaly</h3><p className="muted">Under LRU, the pages held with fewer frames are always also held with more frames. Optimal can achieve at least the smaller memory’s result by making the same choices in a subset of the larger memory.</p></section>
    </div>
  </>;
}
