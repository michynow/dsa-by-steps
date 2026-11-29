import type { Exercise, TestCase } from '@/domain';

const countOf = (
  id: string,
  words: readonly string[],
  queries: readonly string[],
  expected: readonly number[],
): TestCase => ({
  id,
  args: [
    { shape: 'value', value: words },
    { shape: 'value', value: queries },
  ],
  expected: { shape: 'value', value: expected },
});

const countsBy = (words: readonly string[], queries: readonly string[]): readonly number[] =>
  queries.map((query) => words.filter((word) => word.startsWith(query)).length);

const catalogue = ['car', 'card', 'care', 'cat', 'dog'];

const busySize = 1500;
const busyWords = Array.from({ length: busySize }, (_, index) => `item${String(index % 400)}`);
const busyQueries = Array.from({ length: 200 }, (_, index) =>
  `item${String((index * 7919) % 400)}`.slice(0, 4 + (index % 4)),
);

const hugeSize = 30000;
const hugeQueries = Array.from(
  { length: 3000 },
  (_, index) => `w${String((index * 7919) % hugeSize)}`,
);

export const countWithPrefixExercise: Exercise = {
  functionName: 'countWithPrefix',
  starterCode:
    'function countWithPrefix(words: string[], queries: string[]): number[] {\n  return queries.map(() => 0);\n}\n',
  referenceSolution: `interface TrieNode {
  count: number;
  children: Map<string, TrieNode>;
}

function countWithPrefix(words: string[], queries: string[]): number[] {
  const root: TrieNode = { count: 0, children: new Map() };

  for (const word of words) {
    let node = root;
    node.count++;
    for (const char of word) {
      let next = node.children.get(char);
      if (next === undefined) {
        next = { count: 0, children: new Map() };
        node.children.set(char, next);
      }
      next.count++;
      node = next;
    }
  }

  return queries.map((query) => {
    let node: TrieNode | undefined = root;
    for (const char of query) {
      node = node.children.get(char);
      if (node === undefined) return 0;
    }
    return node.count;
  });
}
`,
  visibleTests: [
    countOf('one-prefix', catalogue, ['ca'], [4]),
    countOf('several-queries', catalogue, ['car', 'd', 'x'], [3, 1, 0]),
    countOf('whole-word-counts', ['app', 'apple', 'apt'], ['apple', 'app'], [1, 2]),
    countOf('duplicates-count-twice', ['to', 'to', 'tea'], ['t', 'to'], [3, 2]),
    countOf('the-lesson-example', catalogue, ['ca', 'car', 'do', 'cow'], [4, 3, 1, 0]),
  ],
  hiddenTests: [
    countOf('empty-query-matches-everything', ['a', 'b', 'a'], [''], [3]),
    countOf('no-words', [], ['a', ''], [0, 0]),
    countOf('no-queries', ['a'], [], []),
    countOf('query-longer-than-the-word', ['car'], ['cart', 'carts'], [0, 0]),
    countOf('same-word-three-times', ['go', 'go', 'go'], ['g', 'go', 'gone'], [3, 3, 0]),
    countOf('empty-word-in-the-list', ['', 'a'], ['', 'a'], [2, 1]),
    countOf('prefix-of-one-word-only', ['north', 'nor', 'norm'], ['nort', 'nor', 'no'], [1, 3, 3]),
    countOf('repeated-queries', ['ab', 'ac'], ['a', 'a', 'ab', 'ab'], [2, 2, 1, 1]),
    countOf('busy-catalogue', busyWords, busyQueries, countsBy(busyWords, busyQueries)),
  ],
  complexityTest: {
    id: 'large-catalogue-complexity',
    generator: { kind: 'string-range', prefix: 'w', size: hugeSize },
    extraArgs: [{ shape: 'value', value: hugeQueries }],
    expected: 'reference',
    budgetMultiple: 8,
    complexity: 'O(n + q)',
  },
  hintCount: 3,
};
