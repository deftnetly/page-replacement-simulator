import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compare, parseFrames, parseReference, randomReference, rankResults, simulate } from '../src/algorithms.js';
import { ALGORITHM_IDS, BELADY, BENCHMARK, PRESETS } from '../src/data.js';
import { historyCSV, makeRecord, readHistory } from '../src/storage.js';

function totals(result) {
  return [result.faults, result.hits, result.replacements];
}

test('standard benchmark has 10 FIFO, 9 LRU, and 7 Optimal faults', () => {
  assert.deepEqual(compare(BENCHMARK, 3).map(totals), [[10, 3, 7], [9, 4, 6], [7, 6, 4]]);
});

test('basic FIFO preserves queue order on hits and keeps physical slots', () => {
  const result = simulate(PRESETS[0].pages, 3, 'fifo');
  assert.deepEqual(totals(result), [5, 1, 2]);
  assert.deepEqual(result.steps.map(({ after }) => after), [[7, null, null], [7, 0, null], [7, 0, 1], [2, 0, 1], [2, 0, 1], [2, 3, 1]]);
  assert.deepEqual(result.steps.map(({ replaced }) => replaced), [null, null, null, 7, null, 0]);
});

test('classic Belady string gives FIFO 9 faults with three frames and 10 with four', () => {
  assert.equal(simulate(BELADY, 3, 'fifo').faults, 9);
  assert.equal(simulate(BELADY, 4, 'fifo').faults, 10);
});

test('repeated references fault once and never evict a page', () => {
  for (const algorithm of ALGORITHM_IDS) assert.deepEqual(totals(simulate(PRESETS[3].pages, 3, algorithm)), [1, 4, 0]);
});

test('all unique pages fault every time and evict only once frames are full', () => {
  for (const algorithm of ALGORITHM_IDS) assert.deepEqual(totals(simulate(PRESETS[4].pages, 3, algorithm)), [5, 0, 2]);
});

test('LRU refreshes a resident page on a hit and snapshots remain independent', () => {
  const report = simulate([7, 0, 1, 7, 2], 3, 'lru');
  assert.equal(report.steps[4].replaced, 0);
  assert.deepEqual(report.steps[4].before, [7, 0, 1]);
  assert.deepEqual(report.steps[4].after, [7, 2, 1]);
  assert.notEqual(report.steps[3].after, report.steps[4].before);
  assert.notEqual(report.steps[3].before, report.steps[3].after);
  for (const step of report.steps) assert.equal(step.hits + step.faults, step.number);
  assert.equal(report.hitRate, 20);
  assert.equal(report.faultRate, 80);
});

test('Optimal uses future accesses, then lowest frame index for never-used-again ties', () => {
  const result = simulate([1, 2, 3, 4, 1, 5, 3, 2], 3, 'optimal');
  assert.equal(result.steps[3].replaced, 2);
  assert.equal(result.steps[3].frame, 1);
  assert.equal(result.steps[5].replaced, 1);
  assert.equal(result.steps[5].frame, 0);
});

test('LRU and Optimal fault totals never rise across all ten frame counts for both benchmarks', () => {
  for (const reference of [BELADY, BENCHMARK]) {
    for (const algorithm of ['lru', 'optimal']) {
      let previous = Infinity;
      for (let frames = 1; frames <= 10; frames++) {
        const { faults } = simulate(reference, frames, algorithm, { recordSteps: false });
        assert.ok(faults <= previous);
        previous = faults;
      }
    }
  }
});

test('validates references and accepts mixed separators, zero, and multi-digit pages', () => {
  assert.deepEqual(parseReference(' 7, 10 0,\n 23 '), [7, 10, 0, 23]);
  for (const input of ['', '1,,2', '1,', '1 x', '1 -2', '1 2.5', '9007199254740992']) assert.throws(() => parseReference(input));
  assert.equal(parseFrames('10'), 10);
  for (const input of ['', '0', '11', '2.5', 'abc']) assert.throws(() => parseFrames(input));
});

test('handles a single reference, excess frames, and long strings', () => {
  for (const id of ALGORITHM_IDS) {
    assert.deepEqual(totals(simulate([0], 10, id)), [1, 0, 0]);
    assert.deepEqual(totals(simulate(Array.from({ length: 5100 }, (_, index) => index % 5), 10, id)), [5, 5095, 0]);
  }
});

test('random input validation supports identical bounds and reports invalid ranges', () => {
  assert.deepEqual(randomReference('3', '24', '24'), [24, 24, 24]);
  assert.throws(() => randomReference('0', '0', '9'));
  assert.throws(() => randomReference('3', '9', '0'));
  assert.throws(() => randomReference('3', '', '9'));
});

test('ranking shares first place and CSV exports every algorithm with its statistics', () => {
  const reference = [10, 10];
  const results = compare(reference, 3);
  assert.deepEqual(rankResults(results).map(({ rank, tied }) => [rank, tied]), [[1, true], [1, true], [1, true]]);
  const record = makeRecord({ id: 'test-run', reference, frames: 3, results });
  assert.deepEqual(record.winners, ALGORITHM_IDS);
  const rows = historyCSV([record]).split('\r\n');
  assert.equal(rows.length, 4);
  assert.match(rows[3], /"10, 10","3","OPT","2","1","1","50\.00","50\.00","0","FIFO, LRU, OPT"/);
});

test('history treats corrupted and unavailable storage as empty', (t) => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => '[invalid' } });
  assert.deepEqual(readHistory(), []);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: () => { throw new Error('Storage denied'); } });
  assert.deepEqual(readHistory(), []);
});
