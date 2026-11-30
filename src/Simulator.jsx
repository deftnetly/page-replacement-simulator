import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, FastForward, Pause, Play, RotateCcw, Shuffle, Trash2 } from 'lucide-react';
import { parseFrames, parseReference, randomReference, summarize } from './algorithms.js';
import { ALGORITHMS, ALGORITHM_BY_ID, ALGORITHM_IDS, DEFAULT_CONFIG, PRESETS } from './data.js';
import { FrameTable, MemoryVisualization, ReferenceStrip, StateLegend, StepExplanation } from './Memory.jsx';
import { AlgorithmIcon, EmptyState, ErrorMessage, PageHeading, Percent } from './ui.jsx';

const DEFAULT_RANDOM = { length: '13', minimum: '0', maximum: '9' };
const EMPTY_TOTALS = summarize();

function Configuration({ config, setConfig, onRun, onReset }) {
  const [error, setError] = useState('');
  const [randomError, setRandomError] = useState('');
  const [random, setRandom] = useState(DEFAULT_RANDOM);
  function update(key, value) {
    setConfig({ ...config, [key]: value });
    setError('');
  }
  function run(event) {
    event.preventDefault();
    try {
      const reference = parseReference(config.reference);
      const frames = parseFrames(config.frames);
      onRun(reference, frames, config.algorithm === 'all' ? ALGORITHM_IDS : [config.algorithm]);
      setError('');
    } catch (issue) {
      setError(issue.message);
    }
  }
  function generate(event) {
    event.preventDefault();
    try {
      update('reference', randomReference(random.length, random.minimum, random.maximum).join(', '));
      setRandomError('');
    } catch (issue) {
      setRandomError(issue.message);
    }
  }
  function reset() {
    setConfig(DEFAULT_CONFIG);
    setRandom(DEFAULT_RANDOM);
    setError('');
    setRandomError('');
    onReset();
  }
  const presetIndex = PRESETS.findIndex(({ pages }) => pages.join(', ') === config.reference);
  return <section className="card padded configuration" aria-labelledby="config-title">
    <div className="section-heading compact"><div><h2 id="config-title">Simulation setup</h2><p>Choose a reference string, frame count, and replacement policy.</p></div></div>
    <form onSubmit={run} noValidate>
      <div className="form-grid sim-fields">
        <label className="field field-full">Reference string<textarea rows="3" value={config.reference} onChange={(event) => update('reference', event.target.value)} placeholder="7, 0, 1, 2, 0, 3" aria-describedby="ref-hint" /><small id="ref-hint">Use non-negative whole numbers separated by commas or spaces.</small></label>
        <label className="field">Memory frames<input type="number" min="1" max="10" step="1" value={config.frames} onChange={(event) => update('frames', event.target.value)} /><small>1–10 simulated physical RAM slots.</small></label>
        <label className="field">Algorithm<select value={config.algorithm} onChange={(event) => update('algorithm', event.target.value)}><option value="all">Compare All Algorithms</option>{ALGORITHMS.map(({ id, label, name }) => <option key={id} value={id}>{id === 'optimal' ? name : `${label} · ${name}`}</option>)}</select></label>
        <label className="field">Preset examples<select value={presetIndex < 0 ? '' : presetIndex} onChange={(event) => { if (event.target.value !== '') update('reference', PRESETS[Number(event.target.value)].pages.join(', ')); }}><option value="">Select an example</option>{PRESETS.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}</select></label>
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      <div className="button-row setup-actions"><button className="button primary" type="submit"><Play size={17} fill="currentColor" /> Run Simulation</button><button className="button secondary" type="button" onClick={reset}><RotateCcw size={16} /> Reset</button><button className="button ghost" type="button" onClick={() => update('reference', '')}><Trash2 size={16} /> Clear Input</button></div>
    </form>
    <details className="random-panel"><summary><Shuffle size={17} /> Random reference string</summary>
      <form onSubmit={generate} noValidate>
        <div className="form-grid random-fields">
          {[['length', 'Length', 1, 5000], ['minimum', 'Minimum page', 0], ['maximum', 'Maximum page', 0]].map(([key, label, min, max]) => <label className="field" key={key}>{label}<input type="number" step="1" min={min} max={max} value={random[key]} onChange={(event) => setRandom({ ...random, [key]: event.target.value })} /></label>)}
          <button type="submit" className="button secondary"><Shuffle size={16} /> Generate Random</button>
        </div>
        <ErrorMessage>{randomError}</ErrorMessage>
      </form>
    </details>
  </section>;
}

function Playback({ position, total, playing, speed, onSeek, onPlay, onPause, onSpeed }) {
  return <div className="playback">
    <div className="playback-controls">
      <div className="button-row">
        {playing ? <button className="button primary" type="button" onClick={onPause}><Pause size={17} /> Pause</button> : <button className="button primary" type="button" onClick={onPlay}><Play size={17} fill="currentColor" /> Play</button>}
        <button className="icon-button" type="button" disabled={!position} onClick={() => onSeek(position - 1)} title="Previous step" aria-label="Previous step"><ChevronLeft size={19} /></button>
        <button className="icon-button" type="button" disabled={position === total} onClick={() => onSeek(position + 1)} title="Next step" aria-label="Next step"><ChevronRight size={19} /></button>
        <button className="icon-button" type="button" disabled={!position && !playing} onClick={() => onSeek(0)} title="Restart" aria-label="Restart"><RotateCcw size={17} /></button>
        <button className="icon-button" type="button" disabled={position === total} onClick={() => onSeek(total)} title="Skip to end" aria-label="Skip to end"><FastForward size={17} /></button>
      </div>
      <label className="speed-label">Speed <select value={speed} onChange={(event) => onSpeed(Number(event.target.value))}>{[0.5, 1, 1.5, 2].map((value) => <option key={value} value={value}>{value}×</option>)}</select></label>
    </div>
    <div className="progress-heading"><span>Step <strong>{position}</strong> of {total}</span><span>{Math.round(position / total * 100)}%</span></div>
    <progress max={total} value={position} aria-label="Simulation progress" />
  </div>;
}

function Statistics({ stats, total, frames }) {
  const values = [
    ['Total references', total], ['Processed references', stats.processed], ['Memory frames', frames], ['Page replacements', stats.replacements, 'evicted'],
    ['Page hits', stats.hits, 'hit'], ['Page faults', stats.faults, 'fault'], ['Hit rate', <Percent value={stats.hitRate} />, 'hit'], ['Fault rate', <Percent value={stats.faultRate} />, 'fault'],
  ];
  return <dl className="stat-grid" aria-label="Current simulation statistics">{values.map(([label, value, tone]) => <div key={label}><dt>{label}</dt><dd className={tone}>{value}</dd></div>)}</dl>;
}

function RunView({ run, position, setPosition, onComplete }) {
  const [active, setActive] = useState(run.results[0].algorithm);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const total = run.reference.length;
  const result = run.results.find(({ algorithm }) => algorithm === active);
  const step = result.steps[position - 1];

  useEffect(() => {
    if (position === total) onComplete(run);
    if (!playing || position === total) return undefined;
    const timer = setTimeout(() => {
      const next = position + 1;
      setPosition(next);
      if (next === total) setPlaying(false);
    }, 900 / speed);
    return () => clearTimeout(timer);
  }, [position, playing, speed, total, run, onComplete, setPosition]);

  function seek(next) {
    setPlaying(false);
    setPosition(next);
  }
  function play() {
    if (position === total) setPosition(0);
    setPlaying(true);
  }

  return <>
    <section className="card padded simulation-view" aria-labelledby="playback-title">
      <div className="section-heading compact"><div><h2 id="playback-title">Simulation playback</h2><p>{run.frames} {run.frames === 1 ? 'frame' : 'frames'} · {run.results.length === 1 ? ALGORITHM_BY_ID[active].name : 'Synchronized algorithm comparison'}</p></div>{position === total && <span className="status-badge hit">Complete</span>}</div>
      <Playback position={position} total={total} playing={playing} speed={speed} onSeek={seek} onPlay={play} onPause={() => setPlaying(false)} onSpeed={setSpeed} />
      <ReferenceStrip reference={run.reference} position={position} onSeek={seek} />
      {run.results.length > 1 && <div className="algorithm-switcher" role="group" aria-label="Choose an algorithm to inspect">
        {run.results.map((item) => {
          const totals = item.steps[position - 1] ?? EMPTY_TOTALS;
          return <button key={item.algorithm} type="button" aria-pressed={item.algorithm === active} onClick={() => setActive(item.algorithm)}>
            <AlgorithmIcon algorithm={item.algorithm} /><span><strong>{ALGORITHM_BY_ID[item.algorithm].name}</strong><small>{totals.hits} hits · {totals.faults} faults</small></span>
          </button>;
        })}
      </div>}
      <div className="section-heading compact memory-heading"><div><h2>Physical memory</h2><p>{ALGORITHM_BY_ID[active].name}</p></div></div>
      <MemoryVisualization step={step} frameCount={run.frames} />
      <StateLegend />
      <StepExplanation step={step} algorithm={active} />
      <Statistics stats={step ?? EMPTY_TOTALS} total={total} frames={run.frames} />
    </section>
    <section className="card padded"><div className="section-heading compact"><div><h2>{ALGORITHM_BY_ID[active].label} memory frame table</h2><p>Select a column header to jump to that request. Orange cells show replacements.</p></div></div><FrameTable result={result} frameCount={run.frames} position={position} onSeek={seek} /></section>
  </>;
}

export default function Simulator({ config, setConfig, run, position, setPosition, onRun, onReset, onComplete }) {
  return <>
    <PageHeading title="Simulator" description="Step through page requests and watch how each algorithm manages memory." />
    <Configuration config={config} setConfig={setConfig} onRun={onRun} onReset={onReset} />
    {run ? <RunView key={run.id} run={run} position={position} setPosition={setPosition} onComplete={onComplete} />
      : <section className="card"><EmptyState icon={Play} title="Ready to simulate">Run a simulation to inspect page requests, memory frames, and playback statistics.</EmptyState></section>}
  </>;
}
