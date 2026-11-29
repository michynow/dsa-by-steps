import type { Exercise, TestCase } from '@/domain';

const triageOf = (
  id: string,
  priorities: readonly number[],
  expected: readonly number[],
): TestCase => ({
  id,
  args: [{ shape: 'value', value: priorities }],
  expected: { shape: 'value', value: expected },
});

const byPriority = (priorities: readonly number[]): readonly number[] =>
  [...priorities].sort((a, b) => a - b);

const bigSize = 1500;
const scrambledQueue = Array.from({ length: bigSize }, (_, index) => (index * 7919) % 3);
const reversedQueue = Array.from(
  { length: bigSize },
  (_, index) => 2 - Math.floor((index * 3) / bigSize),
);

export const triageTicketsExercise: Exercise = {
  functionName: 'triageTickets',
  starterCode:
    'function triageTickets(priorities: number[]): number[] {\n  return priorities;\n}\n',
  referenceSolution: `function triageTickets(priorities: number[]): number[] {
  const tickets = [...priorities];
  let low = 0;
  let scan = 0;
  let high = tickets.length - 1;

  function swap(a: number, b: number): void {
    const held = tickets[a] ?? 0;
    tickets[a] = tickets[b] ?? 0;
    tickets[b] = held;
  }

  while (scan <= high) {
    const priority = tickets[scan] ?? 0;
    if (priority === 0) {
      swap(low, scan);
      low++;
      scan++;
    } else if (priority === 2) {
      swap(scan, high);
      high--;
    } else {
      scan++;
    }
  }
  return tickets;
}
`,
  visibleTests: [
    triageOf('one-of-each', [2, 1, 0], [0, 1, 2]),
    triageOf('two-priorities', [1, 0, 1, 0], [0, 0, 1, 1]),
    triageOf('already-grouped', [0, 1, 1, 2], [0, 1, 1, 2]),
    triageOf('high-before-low', [2, 2, 0, 0], [0, 0, 2, 2]),
    triageOf('the-lesson-example', [2, 0, 1, 0, 2, 1, 0], [0, 0, 0, 1, 1, 2, 2]),
  ],
  hiddenTests: [
    triageOf('empty-queue', [], []),
    triageOf('one-ticket', [1], [1]),
    triageOf('all-high', [2, 2, 2, 2], [2, 2, 2, 2]),
    triageOf('no-medium', [2, 0, 2, 0, 0], [0, 0, 0, 2, 2]),
    triageOf('reversed-groups', [2, 2, 1, 1, 0, 0], [0, 0, 1, 1, 2, 2]),
    triageOf('scrambled-long-queue', scrambledQueue, byPriority(scrambledQueue)),
    triageOf('reversed-long-queue', reversedQueue, byPriority(reversedQueue)),
  ],
  hintCount: 3,
};
