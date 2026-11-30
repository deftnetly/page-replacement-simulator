import { useId } from 'react';
import { ALGORITHMS } from './data.js';

export function BarChart({ title, rows, max, percent = false }) {
  const titleId = useId();
  const ceiling = max ?? Math.max(1, ...rows.map(({ value }) => value));
  return <figure className="card padded chart-card">
    <figcaption id={titleId}>{title}</figcaption>
    <div className="chart-bars" role="group" aria-labelledby={titleId}>
      {rows.map(({ key, label, value, tone }) => <div className="chart-bar" key={key}>
        <span>{label}</span><svg width="100%" height="12" viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><rect className="bar-background" width="100" height="12" /><rect className={`bar-${tone}`} width={value / ceiling * 100} height="12" /></svg>
        <strong>{percent ? `${value.toFixed(2)}%` : value.toLocaleString()}</strong>
      </div>)}
    </div>
  </figure>;
}

export function FaultLineChart({ series }) {
  const titleId = useId();
  const descriptionId = useId();
  const maxFaults = Math.max(...series.flatMap(({ values }) => values));
  const interval = Math.max(1, Math.ceil(maxFaults / 4));
  const yTicks = Array.from({ length: 5 }, (_, index) => index * interval);
  const left = 70;
  const right = 490;
  const top = 16;
  const bottom = 176;
  const x = (index) => left + index * (right - left) / 9;
  const y = (value) => bottom - value / (interval * 4) * (bottom - top);
  return <figure className="card padded line-card">
    <figcaption id={titleId}>Page faults by memory frame count</figcaption>
    <div className="line-scroll" tabIndex={0} role="region" aria-label="Scrollable line chart">
      <svg className="line-chart" viewBox="0 0 515 228" role="img" aria-labelledby={`${titleId} ${descriptionId}`}>
        <desc id={descriptionId}>{series.map(({ id, values }) => `${id.toUpperCase()}, frames 1 to 10: ${values.join(', ')} page faults`).join('. ')}</desc>
        {yTicks.map((value) => <g key={value}><line className="chart-grid-line" x1={left} x2={right} y1={y(value)} y2={y(value)} /><text x={left - 10} y={y(value)} dy=".33em" textAnchor="end">{value.toLocaleString()}</text></g>)}
        {Array.from({ length: 10 }, (_, index) => <text key={index} x={x(index)} y={bottom + 23} textAnchor="middle">{index + 1}</text>)}
        <text className="axis-title" x={(left + right) / 2} y="220" textAnchor="middle">Memory frames</text>
        <text className="axis-title" transform="translate(13 96) rotate(-90)" textAnchor="middle">Page faults</text>
        {[...series].reverse().map(({ id, values }) => <g className={`chart-series ${id}`} key={id}>
          <polyline fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" points={values.map((value, index) => `${x(index)},${y(value)}`).join(' ')} />
          {values.map((value, index) => <circle fill="var(--surface)" stroke="currentColor" strokeWidth="2" cx={x(index)} cy={y(value)} r="3.5" key={index}><title>{index + 1} frames, {value} faults</title></circle>)}
        </g>)}
      </svg>
    </div>
    <ul className="chart-legend">{ALGORITHMS.map(({ id, label }) => <li key={id}><i className={id} />{label}</li>)}</ul>
    <details className="chart-data"><summary>View chart data</summary><div className="table-scroll" tabIndex={0} role="region" aria-label="Scrollable page faults data table"><table className="data-table"><thead><tr><th scope="col">Frames</th>{ALGORITHMS.map(({ id, label }) => <th scope="col" key={id}>{label}</th>)}</tr></thead><tbody>{Array.from({ length: 10 }, (_, index) => <tr key={index}><th scope="row">{index + 1}</th>{series.map(({ id, values }) => <td key={id}>{values[index]}</td>)}</tr>)}</tbody></table></div></details>
  </figure>;
}
