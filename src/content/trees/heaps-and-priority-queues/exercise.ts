import type { Exercise, TestCase } from '@/domain';

const mostUrgentOf = (
  id: string,
  severities: readonly number[],
  k: number,
  expected: readonly number[],
): TestCase => ({
  id,
  args: [
    { shape: 'value', value: severities },
    { shape: 'value', value: k },
  ],
  expected: { shape: 'value', value: expected },
});

const topOf = (severities: readonly number[], k: number): readonly number[] =>
  [...severities].sort((a, b) => b - a).slice(0, k);

const bigSize = 1500;
const ascendingWaitingRoom = Array.from({ length: bigSize }, (_, index) => index);
const descendingWaitingRoom = Array.from({ length: bigSize }, (_, index) => bigSize - index);
const scrambledWaitingRoom = Array.from(
  { length: bigSize },
  (_, index) => (index * 7919) % bigSize,
);
const repeatedWaitingRoom = Array.from({ length: bigSize }, (_, index) => (index * 7) % 10);

export const mostUrgentExercise: Exercise = {
  functionName: 'mostUrgent',
  starterCode:
    'function mostUrgent(severities: number[], k: number): number[] {\n  return [];\n}\n',
  referenceSolution: `function mostUrgent(severities: number[], k: number): number[] {
  const heap: number[] = [];

  function swap(a: number, b: number): void {
    const held = heap[a] ?? 0;
    heap[a] = heap[b] ?? 0;
    heap[b] = held;
  }

  function siftUp(from: number): void {
    let i = from;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if ((heap[parent] ?? 0) <= (heap[i] ?? 0)) return;
      swap(parent, i);
      i = parent;
    }
  }

  function siftDown(from: number): void {
    let i = from;
    for (;;) {
      let least = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < heap.length && (heap[left] ?? 0) < (heap[least] ?? 0)) least = left;
      if (right < heap.length && (heap[right] ?? 0) < (heap[least] ?? 0)) least = right;
      if (least === i) return;
      swap(i, least);
      i = least;
    }
  }

  if (k <= 0) return [];

  for (const severity of severities) {
    if (heap.length < k) {
      heap.push(severity);
      siftUp(heap.length - 1);
    } else if (severity > (heap[0] ?? 0)) {
      heap[0] = severity;
      siftDown(0);
    }
  }

  const result: number[] = new Array<number>(heap.length);
  for (let slot = heap.length - 1; slot >= 0; slot--) {
    result[slot] = heap[0] ?? 0;
    const last = heap.pop() ?? 0;
    if (heap.length > 0) {
      heap[0] = last;
      siftDown(0);
    }
  }
  return result;
}
`,
  visibleTests: [
    mostUrgentOf('two-of-three', [3, 9, 1], 2, [9, 3]),
    mostUrgentOf('three-of-six', [5, 2, 8, 1, 9, 3], 3, [9, 8, 5]),
    mostUrgentOf('equal-severities', [4, 4, 2, 4], 2, [4, 4]),
    mostUrgentOf('more-slots-than-patients', [2, 7], 5, [7, 2]),
    mostUrgentOf('the-lesson-example', [2, 5, 3, 9, 7, 6, 8], 3, [9, 8, 7]),
  ],
  hiddenTests: [
    mostUrgentOf('empty-waiting-room', [], 3, []),
    mostUrgentOf('no-slots', [4, 8, 1], 0, []),
    mostUrgentOf('one-patient', [6], 1, [6]),
    mostUrgentOf('every-patient', [3, 1, 2], 3, [3, 2, 1]),
    mostUrgentOf('all-equal', [5, 5, 5, 5], 3, [5, 5, 5]),
    mostUrgentOf('already-descending', [9, 8, 7, 6, 5], 2, [9, 8]),
    mostUrgentOf('already-ascending', [1, 2, 3, 4, 5], 2, [5, 4]),
    mostUrgentOf('one-slot', [4, 9, 2, 9, 1], 1, [9]),
    mostUrgentOf('ascending-long-room', ascendingWaitingRoom, 50, topOf(ascendingWaitingRoom, 50)),
    mostUrgentOf(
      'descending-long-room',
      descendingWaitingRoom,
      50,
      topOf(descendingWaitingRoom, 50),
    ),
    mostUrgentOf(
      'scrambled-long-room',
      scrambledWaitingRoom,
      300,
      topOf(scrambledWaitingRoom, 300),
    ),
    mostUrgentOf('repeated-long-room', repeatedWaitingRoom, 200, topOf(repeatedWaitingRoom, 200)),
  ],
  complexityTest: {
    id: 'long-waiting-room-complexity',
    generator: { kind: 'range', size: 200000 },
    extraArgs: [{ shape: 'value', value: 5000 }],
    expected: 'reference',
    budgetMultiple: 8,
    complexity: 'O(n log k)',
  },
  hintCount: 3,
};
