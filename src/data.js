export const BENCHMARK = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2];
export const BELADY = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];

export const PRESETS = [
  { name: 'Basic FIFO Example', pages: [7, 0, 1, 2, 0, 3] },
  { name: 'Standard Algorithm Benchmark', pages: BENCHMARK },
  { name: "Belady’s Anomaly Example", pages: BELADY },
  { name: 'Repeated Page Example', pages: [1, 1, 1, 1, 1] },
  { name: 'All Unique Pages Example', pages: [1, 2, 3, 4, 5] },
];

export const ALGORITHMS = [
  {
    id: 'fifo', label: 'FIFO', name: 'First-In, First-Out',
    summary: 'Evicts the page that has been in memory the longest, following the order pages arrived.',
    example: 'If pages 7, 0, and 1 enter in that order, a fault for page 2 evicts page 7. Accessing 7 again before the fault does not move it to the back of the queue.',
    advantage: 'A queue is simple to maintain and inexpensive to update.',
    disadvantage: 'An old page can still be in heavy use when it is evicted.',
    limitation: 'More frames can increase page faults for some reference strings. This behavior is called Belady’s Anomaly.',
  },
  {
    id: 'lru', label: 'LRU', name: 'Least Recently Used',
    summary: 'Evicts the page that went the longest without being accessed.',
    example: 'With pages 7, 0, and 1 in memory, a hit on 7 makes it the most recently used. A subsequent fault for page 2 evicts page 0.',
    advantage: 'Recent use can be a good predictor of which pages will be needed again.',
    disadvantage: 'Tracking the precise order of accesses adds overhead.',
    limitation: 'Real operating systems often approximate LRU because updating its full access order on every memory reference is costly.',
  },
  {
    id: 'optimal', label: 'OPT', name: 'Optimal',
    summary: 'Looks ahead and evicts the page whose next use is farthest away.',
    example: 'If pages 7, 0, and 1 are in memory and the remaining requests are 2, 0, 1, the fault for 2 evicts 7 because it never appears again.',
    advantage: 'Achieves the minimum possible number of faults for a known reference string.',
    disadvantage: 'Requires exact knowledge of future page requests.',
    limitation: 'Optimal is a theoretical benchmark because an operating system cannot perfectly predict which page a process will request next.',
  },
];

export const ALGORITHM_BY_ID = Object.fromEntries(ALGORITHMS.map((algorithm) => [algorithm.id, algorithm]));
export const ALGORITHM_IDS = ALGORITHMS.map(({ id }) => id);
export const DEFAULT_CONFIG = { reference: BENCHMARK.join(', '), frames: '3', algorithm: 'all' };

export const GLOSSARY = [
  ['Virtual memory', 'Each process sees its own address space. The operating system maps parts of that space into physical RAM and can bring missing data into RAM when it is needed.'],
  ['Page', 'A fixed-size block of virtual memory. In this simulator, a whole number identifies each page.'],
  ['Memory frame', 'A fixed-size slot in physical memory that can hold one page. Frame counts here only affect the simulation.'],
  ['Page hit', 'The requested page is already in one of the simulated frames, so the process can use it immediately.'],
  ['Page fault', 'The requested page is absent from the simulated frames. The operating system must load it before the process can continue.'],
  ['Page replacement', 'When every frame is occupied, a policy selects a resident page to evict so the incoming page has somewhere to go.'],
];
