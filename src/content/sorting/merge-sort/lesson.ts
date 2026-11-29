import type { Cell, ElementRef, Lesson, StepEvent } from '@/domain';

function ref(structureId: string, elementId: string): ElementRef {
  return { structureId, elementId };
}

function cells(prefix: string, values: readonly number[]): readonly Cell[] {
  return values.map((value) => ({ id: `${prefix}${String(value)}`, value }));
}

function array(id: string, prefix: string, values: readonly number[]): StepEvent {
  return { type: 'create', structure: { kind: 'array', id, cells: cells(prefix, values) } };
}

function copyToMerged(
  from: 'left' | 'right',
  fromPrefix: string,
  value: number,
  index: number,
): readonly StepEvent[] {
  return [
    { type: 'remove-cell', target: ref(from, `${fromPrefix}${String(value)}`) },
    {
      type: 'insert-cell',
      structureId: 'merged',
      index,
      cell: { id: `m${String(value)}`, value },
    },
  ];
}

export const mergeSortLesson: Lesson = {
  slug: 'merge-sort',
  outcomes: [
    'count-disagreeing-pairs',
    'read-the-recursion-tree',
    'trace-the-merge',
    'count-pairs-while-merging',
    'state-the-cost',
  ],
  initialScene: { structures: [], pointers: [], highlights: [] },
  steps: [
    {
      id: 'overview',
      kind: 'explain',
      events: [
        array('sample-left', 's', [2, 5]),
        array('sample-right', 't', [3, 4]),
        array('sample-merged', 'u', [2, 3, 4, 5]),
      ],
    },
    {
      id: 'the-problem',
      kind: 'problem',
      events: [
        { type: 'remove', structureId: 'sample-left' },
        { type: 'remove', structureId: 'sample-right' },
        { type: 'remove', structureId: 'sample-merged' },
        array('ranks', 'a', [5, 2, 7, 1, 8, 3, 6, 4]),
      ],
    },
    {
      id: 'count-by-hand',
      kind: 'explain',
      events: [
        { type: 'highlight', highlight: { target: ref('ranks', 'a5'), tone: 'compare' } },
        { type: 'highlight', highlight: { target: ref('ranks', 'a2'), tone: 'compare' } },
      ],
      check: {
        kind: 'choice',
        id: 'pairs-to-compare',
        options: ['twenty-eight', 'eight', 'fifty-six', 'sixty-four'],
        correct: 'twenty-eight',
      },
    },
    {
      id: 'split-in-halves',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'ranks' },
        array('left', 'b', [5, 2, 7, 1]),
        array('right', 'c', [8, 3, 6, 4]),
      ],
      check: {
        kind: 'choice',
        id: 'cross-pairs-and-sorting',
        options: ['unchanged', 'fewer', 'more', 'never-counted'],
        correct: 'unchanged',
      },
    },
    {
      id: 'keep-splitting',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'left' },
        array('left-front', 'd', [5, 2]),
        array('left-back', 'f', [7, 1]),
      ],
      check: {
        kind: 'choice',
        id: 'rounds-of-halving',
        options: ['three-rounds', 'eight-rounds', 'four-rounds', 'two-rounds'],
        correct: 'three-rounds',
      },
    },
    {
      id: 'sort-the-halves',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'left-front' },
        { type: 'remove', structureId: 'left-back' },
        array('left', 'e', [1, 2, 5, 7]),
        { type: 'swap', structureId: 'right', a: 'c8', b: 'c3' },
        { type: 'swap', structureId: 'right', a: 'c8', b: 'c4' },
      ],
      check: {
        kind: 'order',
        id: 'right-half-sorted',
        structureId: 'right',
        correct: ['c3', 'c4', 'c6', 'c8'],
      },
    },
    {
      id: 'start-the-merge',
      kind: 'explain',
      events: [
        { type: 'create', structure: { kind: 'array', id: 'merged', cells: [] } },
        ...copyToMerged('left', 'e', 1, 0),
        ...copyToMerged('left', 'e', 2, 1),
        { type: 'highlight', highlight: { target: ref('merged', 'm1'), tone: 'done' } },
        { type: 'highlight', highlight: { target: ref('merged', 'm2'), tone: 'done' } },
      ],
    },
    {
      id: 'the-right-film-wins',
      kind: 'explain',
      events: [
        ...copyToMerged('right', 'c', 3, 2),
        { type: 'highlight', highlight: { target: ref('left', 'e5'), tone: 'error' } },
        { type: 'highlight', highlight: { target: ref('left', 'e7'), tone: 'error' } },
      ],
      check: { kind: 'predict', id: 'next-cell-copied', correct: ref('right', 'c3') },
    },
    {
      id: 'count-the-jump',
      kind: 'explain',
      events: copyToMerged('right', 'c', 4, 3),
      check: {
        kind: 'choice',
        id: 'disagreements-added-by-four',
        options: ['two-more', 'one-more', 'none-more', 'four-more'],
        correct: 'two-more',
      },
    },
    {
      id: 'finish-the-merge',
      kind: 'explain',
      events: [
        ...copyToMerged('left', 'e', 5, 4),
        ...copyToMerged('right', 'c', 6, 5),
        ...copyToMerged('left', 'e', 7, 6),
        ...copyToMerged('right', 'c', 8, 7),
        { type: 'remove', structureId: 'left' },
        { type: 'remove', structureId: 'right' },
      ],
      check: {
        kind: 'choice',
        id: 'disagreements-in-the-rest',
        options: ['one-in-the-rest', 'none-in-the-rest', 'two-in-the-rest', 'three-in-the-rest'],
        correct: 'one-in-the-rest',
      },
    },
    {
      id: 'why-n-log-n',
      kind: 'explain',
      events: [{ type: 'highlight', highlight: { target: ref('merged', 'm1'), tone: 'done' } }],
      check: {
        kind: 'choice',
        id: 'total-cost',
        options: ['n-log-n', 'n-squared', 'n-linear', 'log-n'],
        correct: 'n-log-n',
      },
    },
    {
      id: 'count-preview',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'merged' },
        array('ranks-again', 'x', [5, 2, 7, 1, 8, 3, 6, 4]),
      ],
    },
    {
      id: 'where-you-meet-it',
      kind: 'explain',
      events: [{ type: 'remove', structureId: 'ranks-again' }],
    },
  ],
};
