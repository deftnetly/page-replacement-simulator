import { ALGORITHM_BY_ID } from './data.js';
import { parseFrames, rankResults } from './algorithms.js';

export function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const HISTORY_KEY = 'memory-lab-history-v1';

export function readHistory() {
  const records = readStorage(HISTORY_KEY, []);
  if (!Array.isArray(records)) return [];
  return records.filter((record) => {
    try {
      return typeof record?.id === 'string' && Number.isFinite(Date.parse(record.date))
        && Number.isInteger(record.frames) && parseFrames(record.frames) > 0
        && Array.isArray(record.reference) && record.reference.length > 0
        && record.reference.every((page) => Number.isSafeInteger(page) && page >= 0)
        && Array.isArray(record.results) && record.results.length > 0
        && record.results.every((row) => Object.hasOwn(ALGORITHM_BY_ID, row.algorithm)
          && ['hits', 'faults', 'replacements', 'hitRate', 'faultRate'].every((key) => Number.isFinite(row[key]))
          && row.hits + row.faults === record.reference.length);
    } catch {
      return false;
    }
  }).map((record) => ({ ...record, winners: bestAlgorithms(record.results) }));
}

function bestAlgorithms(results) {
  return results.length > 1 ? rankResults(results).filter(({ rank }) => rank === 1).map(({ algorithm }) => algorithm) : [];
}

export function makeRecord({ id, reference, frames, results }) {
  const totals = results.map(({ algorithm, hits, faults, replacements, hitRate, faultRate }) => ({
    algorithm, hits, faults, replacements, hitRate, faultRate,
  }));
  return { id, date: new Date().toISOString(), reference, frames, results: totals, winners: bestAlgorithms(totals) };
}

export function newRunId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function formatDate(date) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));
}

const quote = (value) => `"${String(value).replaceAll('"', '""')}"`;

export function historyCSV(records) {
  const header = ['Simulation ID', 'Completed at (UTC)', 'Reference string', 'Memory frames', 'Algorithm',
    'Total references', 'Page hits', 'Page faults', 'Hit rate (%)', 'Fault rate (%)', 'Page replacements', 'Best performers'];
  const rows = records.flatMap((record) => record.results.map((result) => [
    record.id, record.date, record.reference.join(', '), record.frames, ALGORITHM_BY_ID[result.algorithm].label,
    record.reference.length, result.hits, result.faults, result.hitRate.toFixed(2), result.faultRate.toFixed(2),
    result.replacements, record.winners.map((algorithm) => ALGORITHM_BY_ID[algorithm].label).join(', '),
  ]));
  return [header, ...rows].map((row) => row.map(quote).join(',')).join('\r\n');
}

export function downloadHistory(records) {
  const url = URL.createObjectURL(new Blob(['\ufeff', historyCSV(records)], { type: 'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'memory-lab-simulations.csv';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
