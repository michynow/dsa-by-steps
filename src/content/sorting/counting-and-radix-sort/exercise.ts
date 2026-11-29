import type { Exercise, TestCase } from '@/domain';

const sortedOf = (
  id: string,
  scores: readonly number[],
  expected: readonly number[],
): TestCase => ({
  id,
  args: [{ shape: 'value', value: scores }],
  expected: { shape: 'value', value: expected },
});

const bigSize = 5000;
const scoreRange = Array.from({ length: 101 }, (_, index) => index);
const bigScores = Array.from({ length: bigSize }, (_, index) => (index * 37) % 101);
const bigSorted = [...bigScores].sort((a, b) => a - b);

export const sortScoresExercise: Exercise = {
  functionName: 'sortScores',
  starterCode: 'function sortScores(scores: number[]): number[] {\n  return scores;\n}\n',
  referenceSolution: `function sortScores(scores: number[]): number[] {
  const counts = new Array<number>(101).fill(0);
  for (const score of scores) {
    counts[score] = (counts[score] ?? 0) + 1;
  }

  const sorted: number[] = [];
  for (let score = 0; score <= 100; score++) {
    for (let times = counts[score] ?? 0; times > 0; times--) {
      sorted.push(score);
    }
  }
  return sorted;
}
`,
  visibleTests: [
    sortedOf('two-scores', [72, 65], [65, 72]),
    sortedOf('already-sorted', [10, 20, 30, 40], [10, 20, 30, 40]),
    sortedOf('repeated-scores', [85, 60, 85, 70], [60, 70, 85, 85]),
    sortedOf('both-ends', [100, 0, 50, 100, 0], [0, 0, 50, 100, 100]),
    sortedOf('the-lesson-example', [3, 5, 1, 3, 0, 5, 2, 3], [0, 1, 2, 3, 3, 3, 5, 5]),
  ],
  hiddenTests: [
    sortedOf('nobody-sat-the-exam', [], []),
    sortedOf('one-student', [42], [42]),
    sortedOf('everyone-equal', [77, 77, 77, 77], [77, 77, 77, 77]),
    sortedOf('lowest-and-highest', [100, 0, 100, 0], [0, 0, 100, 100]),
    sortedOf('every-score-in-order', scoreRange, scoreRange),
    sortedOf('every-score-reversed', [...scoreRange].reverse(), scoreRange),
    sortedOf('a-whole-country', bigScores, bigSorted),
  ],
  hintCount: 3,
};
