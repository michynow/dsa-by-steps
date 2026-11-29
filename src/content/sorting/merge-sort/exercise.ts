import type { Exercise, TestCase } from '@/domain';

const countOf = (id: string, ranking: readonly number[], expected: number): TestCase => ({
  id,
  args: [{ shape: 'value', value: ranking }],
  expected: { shape: 'value', value: expected },
});

const pairCount = (ranking: readonly number[]): number =>
  ranking.reduce(
    (total, rank, index) => total + ranking.slice(index + 1).filter((later) => rank > later).length,
    0,
  );

const bigSize = 1500;
const sortedRanking = Array.from({ length: bigSize }, (_, index) => index + 1);
const reversedRanking = Array.from({ length: bigSize }, (_, index) => bigSize - index);
const scrambledRanking = Array.from({ length: bigSize }, (_, index) => (index * 7919) % bigSize);

export const countDisagreementsExercise: Exercise = {
  functionName: 'countDisagreements',
  starterCode: 'function countDisagreements(ranking: number[]): number {\n  return 0;\n}\n',
  referenceSolution: `function countDisagreements(ranking: number[]): number {
  let count = 0;

  function sortAndCount(items: number[]): number[] {
    if (items.length <= 1) return items;
    const middle = Math.floor(items.length / 2);
    const left = sortAndCount(items.slice(0, middle));
    const right = sortAndCount(items.slice(middle));
    const merged: number[] = [];
    let i = 0;
    let j = 0;
    while (i < left.length && j < right.length) {
      if ((right[j] ?? 0) < (left[i] ?? 0)) {
        count += left.length - i;
        merged.push(right[j] ?? 0);
        j++;
      } else {
        merged.push(left[i] ?? 0);
        i++;
      }
    }
    return merged.concat(left.slice(i), right.slice(j));
  }

  sortAndCount(ranking);
  return count;
}
`,
  visibleTests: [
    countOf('full-agreement', [1, 2, 3, 4], 0),
    countOf('one-swap', [1, 3, 2, 4], 1),
    countOf('opposite-lists', [4, 3, 2, 1], 6),
    countOf('tied-ranks', [2, 1, 2, 1], 3),
    countOf('the-lesson-example', [5, 2, 7, 1, 8, 3, 6, 4], 13),
  ],
  hiddenTests: [
    countOf('no-films', [], 0),
    countOf('one-film', [7], 0),
    countOf('all-tied', [3, 3, 3, 3], 0),
    countOf('pairs-across-the-halves', [3, 4, 1, 2], 4),
    countOf('sorted-long-list', sortedRanking, 0),
    countOf('reversed-long-list', reversedRanking, (bigSize * (bigSize - 1)) / 2),
    countOf('scrambled-long-list', scrambledRanking, pairCount(scrambledRanking)),
  ],
  complexityTest: {
    id: 'long-ranking-complexity',
    generator: { kind: 'range', size: 30000 },
    expected: 'reference',
    budgetMultiple: 8,
    complexity: 'O(n log n)',
  },
  hintCount: 3,
};
