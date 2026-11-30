import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Cpu, Database, MoveRight, Replace, TriangleAlert } from 'lucide-react';
import { ALGORITHM_BY_ID } from './data.js';

export function StateLegend() {
  return <ul className="state-legend" aria-label="Memory state legend">
    <li><i className="requested" /> Requested page</li><li><i className="hit" /> Page hit</li>
    <li><i className="fault" /> Page fault</li><li><i className="evicted" /> Evicted page</li><li><i className="empty" /> Empty frame</li>
  </ul>;
}

export function ReferenceStrip({ reference, position, onSeek }) {
  const start = position ? Math.floor((position - 1) / 36) * 36 : 0;
  const end = Math.min(start + 36, reference.length);
  const scroll = useRef(null);
  const active = useRef(null);
  useEffect(() => revealActive(scroll.current, active.current), [position]);
  return <div className="reference-section">
    <div className="reference-heading"><h3>Reference string</h3><span>Requests {start + 1}–{end} of {reference.length}</span></div>
    <div className="reference-strip" ref={scroll}>
      {reference.slice(start, end).map((page, index) => {
        const step = start + index + 1;
        return <button className={step === position ? 'current' : step < position ? 'processed' : ''} type="button" key={step}
          ref={step === position ? active : null} aria-current={step === position ? 'step' : undefined} onClick={() => onSeek(step)}
          aria-label={`Step ${step}, page ${page}`}>{page}</button>;
      })}
    </div>
  </div>;
}

function revealActive(container, active, leftPadding = 0) {
  if (!container || !active) return;
  const containerBounds = container.getBoundingClientRect();
  const activeBounds = active.getBoundingClientRect();
  if (activeBounds.right > containerBounds.right) container.scrollLeft += activeBounds.right - containerBounds.right;
  if (activeBounds.left < containerBounds.left + leftPadding) container.scrollLeft -= containerBounds.left + leftPadding - activeBounds.left;
}

export function FrameTable({ result, frameCount, position, onSeek }) {
  const windowSize = 48;
  const [browsing, setBrowsing] = useState(null);
  const scroll = useRef(null);
  const active = useRef(null);
  const label = useRef(null);
  const activeWindow = Math.floor(Math.max(0, position - 1) / windowSize);
  const shownWindow = browsing?.at === position ? browsing.window : activeWindow;
  const start = shownWindow * windowSize;
  const steps = result.steps.slice(start, start + windowSize);
  const lastWindow = Math.ceil(result.steps.length / windowSize) - 1;
  useEffect(() => {
    if (scroll.current) scroll.current.scrollLeft = 0;
  }, [shownWindow, result]);
  useEffect(() => revealActive(scroll.current, active.current, label.current?.offsetWidth), [position, shownWindow, result]);
  return <div className="frame-table">
    {lastWindow > 0 && <div className="table-window">
      <small>Steps {start + 1}–{start + steps.length} of {result.steps.length}</small>
      <button type="button" className="icon-button" aria-label="Previous table columns" disabled={!shownWindow} onClick={() => setBrowsing({ at: position, window: shownWindow - 1 })}><ChevronLeft size={17} /></button>
      <button type="button" className="icon-button" aria-label="Next table columns" disabled={shownWindow >= lastWindow} onClick={() => setBrowsing({ at: position, window: shownWindow + 1 })}><ChevronRight size={17} /></button>
    </div>}
    <div className="table-scroll" ref={scroll} tabIndex={0} role="region" aria-label={`${ALGORITHM_BY_ID[result.algorithm].label} memory frame table, scrollable`}>
      <table className="memory-table">
        <caption className="sr-only">{ALGORITHM_BY_ID[result.algorithm].name} memory frames after each reference</caption>
        <thead><tr><th scope="col" ref={label}>Reference</th>{steps.map((step) => <th scope="col" key={step.number} className={position === step.number ? 'table-current' : ''} ref={position === step.number ? active : null}>
          <button type="button" onClick={() => onSeek(step.number)} aria-label={`Go to step ${step.number}, page ${step.page}`} aria-current={position === step.number ? 'step' : undefined}>{step.page}</button>
        </th>)}</tr></thead>
        <tbody>
          {Array.from({ length: frameCount }, (_, frame) => <tr key={frame}><th scope="row">Frame {frame + 1}</th>{steps.map((step) => {
            const evicted = step.frame === frame && step.replaced !== null;
            return <td key={step.number} className={`${position === step.number ? 'table-current' : ''} ${evicted ? 'table-replaced' : ''}`} title={evicted ? `Replaced page ${step.replaced}` : undefined}>
              {step.after[frame] ?? <span className="empty-cell">—</span>}{evicted && <span className="sr-only"> replaced page {step.replaced}</span>}
            </td>;
          })}</tr>)}
          <tr><th scope="row">Status</th>{steps.map((step) => <td key={step.number} className={position === step.number ? 'table-current' : ''}><abbr title={step.status === 'hit' ? 'Page hit' : 'Page fault'} className={`status-badge ${step.status}`}>{step.status === 'hit' ? 'H' : 'F'}</abbr></td>)}</tr>
        </tbody>
      </table>
    </div>
  </div>;
}

export function MemoryVisualization({ step, frameCount }) {
  const frameValues = step?.after ?? Array(frameCount).fill(null);
  const action = !step ? 'Awaiting request' : step.status === 'hit' ? 'Use resident page' : step.replaced === null ? 'Load page' : 'Replace page';
  return <>
    <div className="process-flow" aria-label="CPU page request, memory check, result, then action">
      <span><Cpu size={17} />{step ? `Request page ${step.page}` : 'CPU request'}</span><MoveRight size={15} className="flow-arrow" />
      <span><Database size={17} />Check memory</span><MoveRight size={15} className="flow-arrow" />
      <span className={step?.status ?? ''}>{step?.status === 'hit' ? <Check size={17} /> : <TriangleAlert size={17} />}{step ? `Page ${step.status}` : 'Hit or fault'}</span><MoveRight size={15} className="flow-arrow" />
      <span><Replace size={17} />{action}</span>
    </div>
    <div className="ram-frames" aria-label="Simulated physical memory">
      {frameValues.map((page, index) => {
        const affected = step?.frame === index;
        return <div className={`ram-frame ${page === null ? 'empty' : ''} ${affected ? step.status : ''}`} key={index}>
          <span>Frame {index + 1}</span><strong className={affected && step.status === 'fault' ? 'arriving' : ''} key={`${page}-${affected ? step.number : ''}`}>{page ?? '—'}</strong>
          {affected && step.replaced !== null ? <small className="eviction">Evicted {step.replaced}</small> : <small>{page === null ? 'Empty' : affected ? (step.status === 'hit' ? 'Hit' : 'Loaded') : 'Resident'}</small>}
        </div>;
      })}
    </div>
  </>;
}

export function StepExplanation({ step, algorithm }) {
  return <section className="step-explanation" aria-live="polite">
    <div className="reference-heading"><h3>{step ? `Step ${step.number} · ${ALGORITHM_BY_ID[algorithm].label} decision` : 'Step explanation'}</h3>
      {step && <span className={`status-badge ${step.status}`}>Page {step.status}</span>}
    </div>
    <p>{step?.explanation ?? 'Play or choose a reference to see how the algorithm handles the request.'}</p>
    {step && <div className="decision-details"><span>Requested <b>{step.page}</b></span><span>Frame <b>{step.frame + 1}</b></span>{step.replaced !== null && <span className="eviction">Evicted <b>{step.replaced}</b></span>}</div>}
  </section>;
}
