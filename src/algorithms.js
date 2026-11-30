import { ALGORITHM_IDS } from './data.js';

export function parseReference(input) {
  const trimmed = input.trim();
  if (!trimmed) throw new Error('Enter at least one page number.');
  const segments = trimmed.split(',');
  if (segments.some((segment) => !segment.trim())) {
    throw new Error('Enter a page number between commas.');
  }
  return segments.flatMap((segment) => segment.trim().split(/\s+/)).map((token) => {
    if (!/^\d+$/.test(token)) throw new Error('Use non-negative whole numbers separated by commas or spaces.');
    const page = Number(token);
    if (!Number.isSafeInteger(page)) throw new Error('Each page number must be at most 9,007,199,254,740,991.');
    return page;
  });
}

export function parseFrames(input) {
  const value = String(input).trim();
  const frames = Number(value);
  if (!/^\d+$/.test(value) || frames < 1 || frames > 10) {
    throw new Error('Choose a whole number from 1 to 10 for memory frames.');
  }
  return frames;
}

export function fifoPolicy() {
  const queue = [];
  return {
    access: (_page, _index, frame, hit) => { if (!hit) queue.push(frame); },
    victim: () => ({ frame: queue.shift(), reason: 'it was loaded first' }),
  };
}

export function lruPolicy() {
  const lastAccess = new Map();
  return {
    access: (page, index) => lastAccess.set(page, index),
    victim(frames) {
      let frame = 0;
      for (let slot = 1; slot < frames.length; slot++) {
        if (lastAccess.get(frames[slot]) < lastAccess.get(frames[frame])) frame = slot;
      }
      lastAccess.delete(frames[frame]);
      return { frame, reason: 'it has gone the longest without being accessed' };
    },
  };
}

export function optimalPolicy(reference) {
  const nextByPage = new Map();
  const following = new Array(reference.length);
  for (let index = reference.length - 1; index >= 0; index--) {
    following[index] = nextByPage.get(reference[index]) ?? Infinity;
    nextByPage.set(reference[index], index);
  }
  return {
    advance: (page, index) => {
      if (following[index] === Infinity) nextByPage.delete(page);
      else nextByPage.set(page, following[index]);
    },
    victim(frames) {
      let frame = 0;
      let farthest = nextByPage.get(frames[0]) ?? Infinity;
      for (let slot = 1; slot < frames.length && farthest !== Infinity; slot++) {
        const next = nextByPage.get(frames[slot]) ?? Infinity;
        if (next > farthest) {
          frame = slot;
          farthest = next;
        }
      }
      const reason = farthest === Infinity
        ? 'it never appears again in the reference string'
        : `its next use, at step ${farthest + 1}, is farther away than the other resident pages`;
      return { frame, reason };
    },
  };
}

const POLICIES = { fifo: fifoPolicy, lru: lruPolicy, optimal: optimalPolicy };
const LABELS = { fifo: 'FIFO', lru: 'LRU', optimal: 'Optimal' };

export function summarize(hits = 0, faults = 0, replacements = 0) {
  const processed = hits + faults;
  return {
    hits, faults, replacements, processed,
    hitRate: processed ? hits / processed * 100 : 0,
    faultRate: processed ? faults / processed * 100 : 0,
  };
}

export function simulate(reference, frameCount, algorithm, { recordSteps = true } = {}) {
  const policy = POLICIES[algorithm]?.(reference);
  if (!policy) throw new Error('Choose a supported page replacement algorithm.');
  const frames = Array(parseFrames(frameCount)).fill(null);
  const steps = [];
  let hits = 0;
  let faults = 0;
  let replacements = 0;

  reference.forEach((page, index) => {
    const before = recordSteps ? [...frames] : null;
    policy.advance?.(page, index);
    let frame = frames.indexOf(page);
    const hit = frame !== -1;
    let replaced = null;
    let reason;

    if (hit) {
      hits++;
    } else {
      faults++;
      frame = frames.indexOf(null);
      if (frame === -1) {
        ({ frame, reason } = policy.victim(frames));
        replaced = frames[frame];
        replacements++;
      }
      frames[frame] = page;
    }

    policy.access?.(page, index, frame, hit);
    if (recordSteps) {
      let explanation;
      if (hit) {
        explanation = `Page ${page} is already in frame ${frame + 1}. ${algorithm === 'lru' ? 'LRU marks it as the most recently used page.' : 'All resident pages stay in memory.'}`;
      } else if (replaced === null) {
        explanation = `Page ${page} is absent from memory. It loads into empty frame ${frame + 1}.`;
      } else {
        explanation = `All frames are occupied. ${LABELS[algorithm]} evicts page ${replaced} because ${reason}. Page ${page} takes frame ${frame + 1}.`;
      }
      steps.push({
        number: index + 1, page, before, after: [...frames], frame,
        status: hit ? 'hit' : 'fault', replaced, explanation,
        ...summarize(hits, faults, replacements),
      });
    }
  });

  return { algorithm, steps, ...summarize(hits, faults, replacements) };
}

export function rankResults(results) {
  return [...results].sort((a, b) => a.faults - b.faults).map((result, index, sorted) => ({
    ...result,
    rank: sorted.findIndex(({ faults }) => faults === result.faults) + 1,
    tied: sorted.some(({ faults }, otherIndex) => otherIndex !== index && faults === result.faults),
  }));
}

export function compare(reference, frames, recordSteps = false) {
  return ALGORITHM_IDS.map((algorithm) => simulate(reference, frames, algorithm, { recordSteps }));
}

export function randomReference(lengthInput, minInput, maxInput) {
  const length = String(lengthInput).trim();
  const min = String(minInput).trim();
  const max = String(maxInput).trim();
  if (!/^\d+$/.test(length) || Number(length) < 1 || Number(length) > 5000) {
    throw new Error('Choose a random sequence length from 1 to 5,000.');
  }
  if (![min, max].every((value) => /^\d+$/.test(value) && Number.isSafeInteger(Number(value)))) {
    throw new Error('Enter non-negative whole numbers for the minimum and maximum page.');
  }
  const minimum = Number(min);
  const maximum = Number(max);
  if (minimum > maximum) throw new Error('The minimum page must be at most the maximum page.');
  return Array.from({ length: Number(length) }, () => minimum + Math.floor(Math.random() * (maximum - minimum + 1)));
}
