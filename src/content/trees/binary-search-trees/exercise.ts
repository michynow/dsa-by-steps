import type { Exercise, JsonValue, TestCase } from '@/domain';

const shelfOf = (id: string, shelf: readonly JsonValue[], valid: boolean): TestCase => ({
  id,
  args: [{ shape: 'binary-tree', value: shelf }],
  expected: { shape: 'value', value: valid },
});

function balancedShelf(size: number): readonly JsonValue[] {
  const items: JsonValue[] = [];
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

const bigSize = 1000;
const longShelf = balancedShelf(bigSize);
const longShelfWithOneMisfiledBook = [...longShelf.slice(0, -1), -1];
const longChain = Array.from({ length: 500 }, (_, index): readonly JsonValue[] => [index, null])
  .flat()
  .slice(0, -1);

export const isValidShelfExercise: Exercise = {
  functionName: 'isValidShelf',
  starterCode:
    'function isValidShelf(root: TreeNode | null): boolean {\n  return false;\n}\n',
  referenceSolution: `function isValidShelf(root: TreeNode | null): boolean {
  function fits(node: TreeNode | null, below: number, above: number): boolean {
    if (node === null) return true;
    if (node.val <= below || node.val >= above) return false;
    return fits(node.left, below, node.val) && fits(node.right, node.val, above);
  }

  return fits(root, -Infinity, Infinity);
}
`,
  visibleTests: [
    shelfOf('three-books-in-order', [2, 1, 3], true),
    shelfOf('left-book-too-big', [2, 3, 1], false),
    shelfOf('equal-call-numbers', [2, 2, 2], false),
    shelfOf('misfiled-deep-down', [5, 1, 6, null, null, 3, 7], false),
    shelfOf('the-lesson-shelf', [50, 30, 70, 20, 40, 60, 80], true),
  ],
  hiddenTests: [
    shelfOf('empty-shelf', [], true),
    shelfOf('single-book', [7], true),
    shelfOf('negative-call-numbers', [0, -5, 5], true),
    shelfOf('left-chain', [3, 2, null, 1], true),
    shelfOf('right-chain', [1, null, 2, null, 3], true),
    shelfOf('right-child-too-small', [5, null, 8, 4], false),
    shelfOf('child-equals-ancestor', [10, 5, 15, null, 10], false),
    shelfOf('misfiled-in-the-right-subtree', [10, 5, 15, null, null, 6, 20], false),
    shelfOf('misfiled-in-the-left-subtree', [6, 3, 9, 1, 7], false),
    shelfOf('long-balanced-shelf', longShelf, true),
    shelfOf('one-misfiled-book-far-down', longShelfWithOneMisfiledBook, false),
    shelfOf('long-chain', longChain, true),
  ],
  complexityTest: {
    id: 'huge-shelf-complexity',
    generator: { kind: 'binary-tree-range', size: 1500000 },
    expected: 'reference',
    budgetMultiple: 8,
    complexity: 'O(n)',
  },
  hintCount: 3,
};
