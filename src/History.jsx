import { useEffect, useRef, useState } from 'react';
import { Clock3, Eye, Play, Search, Trash2, X } from 'lucide-react';
import { ResultsTable } from './Comparison.jsx';
import { ALGORITHM_BY_ID } from './data.js';
import { downloadHistory, formatDate } from './storage.js';
import { DownloadButton, EmptyState, PageHeading } from './ui.jsx';

function Modal({ title, children, onClose }) {
  const dialog = useRef(null);
  useEffect(() => { dialog.current.showModal(); }, []);
  return <dialog ref={dialog} onClose={onClose} aria-labelledby="modal-title">
    <div className="modal-heading"><h2 id="modal-title">{title}</h2><button type="button" className="icon-button" onClick={() => dialog.current.close()} aria-label="Close dialog"><X size={19} /></button></div>
    {children}
  </dialog>;
}

export default function History({ records, onRerun, onDelete, onClear, storageWarning }) {
  const [search, setSearch] = useState('');
  const [view, setView] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const query = search.trim().toLowerCase();
  const filtered = records.filter((record) => {
    if (!query) return true;
    const searchable = [record.id, record.date, formatDate(record.date), record.frames, `${record.frames} frames`, record.reference.join(' '), record.reference.join(', '), ...record.results.map(({ algorithm }) => `${ALGORITHM_BY_ID[algorithm].label} ${ALGORITHM_BY_ID[algorithm].name}`)];
    return searchable.some((value) => String(value).toLowerCase().includes(query));
  });

  return <>
    <PageHeading title="Simulation History" description="Review, replay, or export your completed simulations." action={<DownloadButton onClick={() => downloadHistory(records)} disabled={!records.length} />} />
    {storageWarning && <p className="form-error" role="status">Browser storage is unavailable. Changes may be lost when this page closes.</p>}
    <section className="card padded">
      <div className="history-tools">
        <label className="search-field"><Search size={18} /><span className="sr-only">Search simulation history</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by page, algorithm, or date" /></label>
        <button type="button" className="button danger-quiet" disabled={!records.length} onClick={() => setConfirming(true)}><Trash2 size={17} /> Clear history</button>
      </div>
      {!filtered.length ? <EmptyState icon={Clock3} title={records.length ? 'No matching simulations' : 'No completed simulations'} action={!records.length && <a className="button secondary" href="#simulator"><Play size={16} /> Start simulation</a>}>
        {records.length ? 'Try a different page number, algorithm, or date.' : 'Finish a playback or run a comparison to save it here.'}
      </EmptyState> : <>
        <p className="result-count" role="status">{filtered.length} {filtered.length === 1 ? 'simulation' : 'simulations'}</p>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable simulation history"><table className="data-table history-table">
          <thead><tr><th scope="col">Completed</th><th scope="col">Reference string</th><th scope="col">Frames</th><th scope="col">Algorithms</th><th scope="col">Fewest faults</th><th scope="col">Actions</th></tr></thead>
          <tbody>{filtered.map((record) => <tr key={record.id}>
            <th scope="row"><time dateTime={record.date}>{formatDate(record.date)}</time></th>
            <td><span className="history-reference">{record.reference.slice(0, 7).join(', ')}{record.reference.length > 7 ? ', …' : ''}</span><small>{record.reference.length} {record.reference.length === 1 ? 'request' : 'requests'}</small></td>
            <td>{record.frames}</td><td>{record.results.map(({ algorithm }) => ALGORITHM_BY_ID[algorithm].label).join(', ')}</td>
            <td>{Math.min(...record.results.map(({ faults }) => faults))}{record.winners.length > 0 && <small>{record.winners.map((id) => ALGORITHM_BY_ID[id].label).join(', ')}</small>}</td>
            <td><div className="button-row row-actions"><button type="button" className="icon-button" title="View results" aria-label="View simulation results" onClick={() => setView(record)}><Eye size={17} /></button><button type="button" className="icon-button" title="Rerun simulation" aria-label="Rerun simulation" onClick={() => onRerun(record)}><Play size={16} /></button><button type="button" className="icon-button danger-quiet" title="Delete simulation" aria-label="Delete simulation" onClick={() => onDelete(record.id)}><Trash2 size={16} /></button></div></td>
          </tr>)}</tbody>
        </table></div>
      </>}
    </section>
    {view && <Modal title="Simulation results" onClose={() => setView(null)}><p className="muted">{formatDate(view.date)} · {view.frames} {view.frames === 1 ? 'frame' : 'frames'}</p><p className="full-reference"><strong>Reference string</strong><span>{view.reference.join(', ')}</span></p><ResultsTable results={view.results} total={view.reference.length} /><div className="button-row modal-actions"><button type="button" className="button primary" onClick={() => onRerun(view)}><Play size={16} /> Rerun simulation</button><DownloadButton onClick={() => downloadHistory([view])} /></div></Modal>}
    {confirming && <Modal title="Clear simulation history?" onClose={() => setConfirming(false)}><p>This deletes every saved simulation from this browser.</p><div className="button-row modal-actions"><form method="dialog"><button className="button secondary" type="submit" autoFocus>Cancel</button></form><button type="button" className="button danger" onClick={() => { onClear(); setConfirming(false); }}><Trash2 size={16} /> Clear all history</button></div></Modal>}
  </>;
}
