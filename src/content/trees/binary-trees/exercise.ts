import type { Exercise, JsonValue, TestCase } from '@/domain';

const rowsOf = (
  id: string,
  tree: readonly JsonValue[],
  rows: readonly (readonly number[])[],
): TestCase => ({
  id,
  args: [{ shape: 'binary-tree', value: tree }],
  expected: { shape: 'value', value: rows },
});

const chainLength = 300;
const rightChain = Array.from({ length: chainLength }, (_, index): JsonValue[] => [index, null])
  .flat()
  .slice(0, -1);
const chainRows = Array.from({ length: chainLength }, (_, index) => [index]);

const perfectValues = Array.from({ length: 63 }, (_, index) => index);
const perfectRows = [0, 1, 2, 3, 4, 5].map((level) =>
  perfectValues.slice(2 ** level - 1, 2 ** (level + 1) - 1),
);

export const levelRowsExercise: Exercise = {
  functionName: 'levelRows',
  starterCode: 'function levelRows(root: TreeNode | null): number[][] {\n  return [];\n}\n',
  referenceSolution: `function levelRows(root: TreeNode | null): number[][] {
  const rows: number[][] = [];
  let level: TreeNode[] = root === null ? [] : [root];
  while (level.length > 0) {
    rows.push(level.map((node) => node.val));
    const next: TreeNode[] = [];
    for (const node of level) {
      if (node.left !== null) next.push(node.left);
      if (node.right !== null) next.push(node.right);
    }
    level = next;
  }
  return rows;
}
`,
  visibleTests: [
    rowsOf('single-match', [1], [[1]]),
    rowsOf('final-and-semifinals', [2, 1, 3], [[2], [1, 3]]),
    rowsOf('only-left-children', [3, 2, null, 1], [[3], [2], [1]]),
    rowsOf('gap-in-a-row', [2, 1, 3, null, 4], [[2], [1, 3], [4]]),
    rowsOf('the-lesson-bracket', [7, 3, 6, 1, 2, 4, 5], [[7], [3, 6], [1, 2, 4, 5]]),
  ],
  hiddenTests: [
    rowsOf('no-matches', [], []),
    rowsOf('only-right-children', [1, null, 2, null, 3], [[1], [2], [3]]),
    rowsOf('leaves-under-different-parents', [1, 2, 3, null, null, 4, 5], [[1], [2, 3], [4, 5]]),
    rowsOf(
      'last-row-not-full',
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      [[1], [2, 3], [4, 5, 6, 7], [8, 9, 10]],
    ),
    rowsOf('repeated-values', [5, 5, 5, 5, 5], [[5], [5, 5], [5, 5]]),
    rowsOf('zero-and-negatives', [0, -1, -2], [[0], [-1, -2]]),
    rowsOf('perfect-tree', perfectValues, perfectRows),
    rowsOf('long-chain', rightChain, chainRows),
  ],
  complexityTest: {
    id: 'big-bracket-complexity',
    generator: { kind: 'binary-tree-range', size: 100000 },
    expected: 'reference',
    budgetMultiple: 8,
    complexity: 'O(n)',
  },
  hintCount: 3,
};
