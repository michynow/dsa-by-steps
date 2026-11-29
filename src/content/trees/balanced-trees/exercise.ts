import type { Exercise, TestCase } from '@/domain';

const shelfOf = (id: string, books: readonly (number | null)[], expected: boolean): TestCase => ({
  id,
  args: [{ shape: 'binary-tree', value: books }],
  expected: { shape: 'value', value: expected },
});

const chainOf = (length: number): readonly (number | null)[] =>
  Array.from({ length }, (_, book) => book).flatMap((book) => (book === 0 ? [book] : [null, book]));

function balancedRange(size: number): readonly (number | null)[] {
  const items: (number | null)[] = [];
  const ranges: (readonly [number, number])[] = [[0, size - 1]];
  for (const [low, high] of ranges) {
    if (low > high) {
      items.push(null);
      continue;
    }
    const middle = Math.floor((low + high) / 2);
    items.push(middle);
    ranges.push([low, middle - 1], [middle + 1, high]);
  }
  while (items[items.length - 1] === null) items.pop();
  return items;
}

export const isBalancedExercise: Exercise = {
  functionName: 'isBalanced',
  starterCode: 'function isBalanced(root: TreeNode | null): boolean {\n  return true;\n}\n',
  referenceSolution: `function isBalanced(root: TreeNode | null): boolean {
  const brokenHeight = -1;

  function heightOrBroken(node: TreeNode | null): number {
    if (node === null) return 0;
    const left = heightOrBroken(node.left);
    if (left === brokenHeight) return brokenHeight;
    const right = heightOrBroken(node.right);
    if (right === brokenHeight) return brokenHeight;
    return Math.abs(left - right) > 1 ? brokenHeight : 1 + Math.max(left, right);
  }

  return heightOrBroken(root) !== brokenHeight;
}
`,
  visibleTests: [
    shelfOf('three-books', [20, 10, 30], true),
    shelfOf('empty-shelf', [], true),
    shelfOf('chain-of-three', [10, null, 20, null, 30], false),
    shelfOf('one-level-off', [20, 10, 30, 5], true),
    shelfOf(
      'ragged-below-an-even-top',
      [50, 30, 70, 20, null, null, 80, 10, null, null, 90],
      false,
    ),
  ],
  hiddenTests: [
    shelfOf('single-book', [7], true),
    shelfOf('two-books-right', [10, null, 20], true),
    shelfOf('chain-leaning-left', [30, 20, null, 10], false),
    shelfOf('deep-leaf-on-one-side', [20, 10, 30, 5, null, null, null, 3], false),
    shelfOf('full-three-levels', [40, 20, 60, 10, 30, 50, 70], true),
    shelfOf('zigzag-chain', [10, null, 30, 20], false),
    shelfOf('long-chain', chainOf(500), false),
    shelfOf('big-balanced-shelf', balancedRange(5000), true),
  ],
  complexityTest: {
    id: 'huge-shelf-complexity',
    generator: { kind: 'binary-tree-range', size: 2000000 },
    expected: 'reference',
    budgetMultiple: 5,
    complexity: 'O(n)',
  },
  hintCount: 3,
};
