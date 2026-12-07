import type { Cell, ElementRef, Lesson, StepEvent, TreeNode } from '@/domain';

function ref(structureId: string, elementId: string): ElementRef {
  return { structureId, elementId };
}

function wordCells(prefix: string, words: readonly string[]): readonly Cell[] {
  return words.map((word) => ({ id: `${prefix}${word}`, value: word }));
}

function array(id: string, prefix: string, words: readonly string[]): StepEvent {
  return { type: 'create', structure: { kind: 'array', id, cells: wordCells(prefix, words) } };
}

function node(id: string, value: string, children: readonly (string | null)[] = []): TreeNode {
  return { id, value, children };
}

function tree(id: string, root: string, nodes: readonly TreeNode[]): StepEvent {
  return { type: 'create', structure: { kind: 'tree', id, nodes, root } };
}

function addNode(structureId: string, id: string, value: string): StepEvent {
  return { type: 'add-tree-node', structureId, node: node(id, value) };
}

function attach(structureId: string, parent: string, slot: number, child: string): StepEvent {
  return { type: 'set-child', structureId, parent, slot, child };
}

function grow(
  structureId: string,
  parent: string,
  slot: number,
  id: string,
  value: string,
): readonly StepEvent[] {
  return [addNode(structureId, id, value), attach(structureId, parent, slot, id)];
}

function done(structureId: string, elementId: string): StepEvent {
  return { type: 'highlight', highlight: { target: ref(structureId, elementId), tone: 'done' } };
}

function wordEnds(...ids: readonly string[]): readonly StepEvent[] {
  return ids.map((id) => done('trie', id));
}

function moveWord(word: string): StepEvent {
  return { type: 'move-pointer', pointerId: 'word', target: ref('words', `w-${word}`) };
}

function moveAt(elementId: string): StepEvent {
  return { type: 'move-pointer', pointerId: 'at', target: ref('trie', elementId) };
}

function swap(a: string, b: string): StepEvent {
  return { type: 'swap', structureId: 'matches', a: `m-${a}`, b: `m-${b}` };
}

const catalogue = ['car', 'card', 'care', 'cat', 'dog'] as const;

const fullTrie: readonly TreeNode[] = [
  node('root', '·', ['c', 'd']),
  node('c', 'c', ['ca']),
  node('ca', 'a', ['car', 'cat']),
  node('car', 'r', ['card', 'care']),
  node('card', 'd'),
  node('care', 'e'),
  node('cat', 't'),
  node('d', 'd', ['do']),
  node('do', 'o', ['dog']),
  node('dog', 'g'),
];

const countedTrie: readonly TreeNode[] = [
  node('k-root', '·:5', ['k-c', 'k-d']),
  node('k-c', 'c:4', ['k-ca']),
  node('k-ca', 'a:4', ['k-car', 'k-cat']),
  node('k-car', 'r:3', ['k-card', 'k-care']),
  node('k-card', 'd:1'),
  node('k-care', 'e:1'),
  node('k-cat', 't:1'),
  node('k-d', 'd:1', ['k-do']),
  node('k-do', 'o:1', ['k-dog']),
  node('k-dog', 'g:1'),
];

const scatteredTrie: readonly TreeNode[] = [
  node('s-root', '·', ['s-a', 's-b', 's-f']),
  node('s-a', 'a', ['s-an']),
  node('s-an', 'n', ['s-ant']),
  node('s-ant', 't'),
  node('s-b', 'b', ['s-be']),
  node('s-be', 'e', ['s-bee']),
  node('s-bee', 'e'),
  node('s-f', 'f', ['s-fo']),
  node('s-fo', 'o', ['s-fox']),
  node('s-fox', 'x'),
];

export const triesLesson: Lesson = {
  slug: 'tries',
  outcomes: [
    'insert-a-word',
    'walk-a-prefix',
    'tell-prefix-from-word',
    'collect-completions',
    'weigh-the-memory',
  ],
  initialScene: { structures: [], pointers: [], highlights: [] },
  steps: [
    {
      id: 'overview',
      kind: 'explain',
      events: [tree('trie', 'root', fullTrie), ...wordEnds(...catalogue)],
    },
    {
      id: 'the-problem',
      kind: 'problem',
      events: [
        { type: 'remove', structureId: 'trie' },
        array('words', 'w-', catalogue),
        tree('trie', 'root', [node('root', '·')]),
      ],
    },
    {
      id: 'insert-the-first-word',
      kind: 'explain',
      events: [
        { type: 'point', pointer: { id: 'word', label: 'word', target: ref('words', 'w-car') } },
        ...grow('trie', 'root', 0, 'c', 'c'),
        ...grow('trie', 'c', 0, 'ca', 'a'),
        ...grow('trie', 'ca', 0, 'car', 'r'),
        ...wordEnds('car'),
      ],
      check: {
        kind: 'choice',
        id: 'nodes-for-a-new-word',
        options: ['three-nodes', 'one-node', 'four-nodes', 'two-nodes'],
        correct: 'three-nodes',
      },
    },
    {
      id: 'share-the-prefix',
      kind: 'explain',
      events: [
        moveWord('card'),
        ...grow('trie', 'car', 0, 'card', 'd'),
        ...wordEnds('car', 'card'),
      ],
      check: { kind: 'predict', id: 'where-card-hangs', correct: ref('trie', 'car') },
    },
    {
      id: 'two-more-words',
      kind: 'explain',
      events: [
        moveWord('care'),
        ...grow('trie', 'car', 1, 'care', 'e'),
        moveWord('cat'),
        ...grow('trie', 'ca', 1, 'cat', 't'),
        ...wordEnds('car', 'card', 'care', 'cat'),
      ],
      check: {
        kind: 'choice',
        id: 'nodes-for-care-and-cat',
        options: ['two-nodes', 'seven-nodes', 'one-node', 'four-nodes'],
        correct: 'two-nodes',
      },
    },
    {
      id: 'a-second-branch',
      kind: 'explain',
      events: [
        moveWord('dog'),
        ...grow('trie', 'root', 1, 'd', 'd'),
        ...grow('trie', 'd', 0, 'do', 'o'),
        ...grow('trie', 'do', 0, 'dog', 'g'),
        ...wordEnds(...catalogue),
      ],
    },
    {
      id: 'walk-down-a-prefix',
      kind: 'explain',
      events: [
        { type: 'drop-pointer', pointerId: 'word' },
        { type: 'remove', structureId: 'words' },
        { type: 'point', pointer: { id: 'at', label: 'at', target: ref('trie', 'root') } },
        moveAt('c'),
        moveAt('ca'),
        moveAt('car'),
        ...wordEnds(...catalogue),
      ],
      check: { kind: 'predict', id: 'where-car-stops', correct: ref('trie', 'car') },
    },
    {
      id: 'a-prefix-is-not-a-word',
      kind: 'explain',
      events: [moveAt('ca'), ...wordEnds(...catalogue)],
      check: {
        kind: 'choice',
        id: 'is-ca-a-word',
        options: ['not-marked', 'path-exists', 'four-words-below', 'must-scan'],
        correct: 'not-marked',
      },
    },
    {
      id: 'collect-the-completions',
      kind: 'explain',
      events: [array('matches', 'm-', ['cat', 'care', 'car', 'card']), ...wordEnds(...catalogue)],
    },
    {
      id: 'walk-the-subtree',
      kind: 'explain',
      events: [
        swap('cat', 'car'),
        swap('card', 'care'),
        swap('care', 'cat'),
        ...wordEnds(...catalogue),
      ],
      check: {
        kind: 'order',
        id: 'completions-in-walk-order',
        structureId: 'matches',
        correct: ['m-car', 'm-card', 'm-care', 'm-cat'],
      },
    },
    {
      id: 'the-memory-cost',
      kind: 'explain',
      events: [
        { type: 'drop-pointer', pointerId: 'at' },
        { type: 'remove', structureId: 'matches' },
        { type: 'remove', structureId: 'trie' },
        tree('scattered', 's-root', scatteredTrie),
        done('scattered', 's-ant'),
        done('scattered', 's-bee'),
        done('scattered', 's-fox'),
      ],
      check: {
        kind: 'choice',
        id: 'what-sets-the-size',
        options: ['distinct-prefixes', 'word-count', 'letter-count', 'longest-word'],
        correct: 'distinct-prefixes',
      },
    },
    {
      id: 'count-preview',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'scattered' },
        tree('counted', 'k-root', countedTrie),
        { type: 'point', pointer: { id: 'query', label: 'ca', target: ref('counted', 'k-ca') } },
      ],
    },
    {
      id: 'where-you-meet-it',
      kind: 'explain',
      events: [
        { type: 'drop-pointer', pointerId: 'query' },
        { type: 'remove', structureId: 'counted' },
      ],
    },
  ],
};
