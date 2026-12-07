import type { Cell, ElementRef, Lesson, StepEvent, TreeNode } from '@/domain';

function ref(structureId: string, elementId: string): ElementRef {
  return { structureId, elementId };
}

function heapTree(values: readonly number[]): readonly TreeNode[] {
  const childAt = (index: number): string | null =>
    index < values.length ? `n${String(index)}` : null;
  return values.map((value, index) => ({
    id: `n${String(index)}`,
    value,
    children: [childAt(2 * index + 1), childAt(2 * index + 2)],
  }));
}

function heapCells(values: readonly number[]): readonly Cell[] {
  return values.map((value) => ({ id: `c${String(value)}`, value }));
}

function createHeap(values: readonly number[]): readonly StepEvent[] {
  return [
    {
      type: 'create',
      structure: { kind: 'tree', id: 'heap', nodes: heapTree(values), root: 'n0' },
    },
    { type: 'create', structure: { kind: 'array', id: 'row', cells: heapCells(values) } },
  ];
}

function removeHeap(): readonly StepEvent[] {
  return [
    { type: 'remove', structureId: 'heap' },
    { type: 'remove', structureId: 'row' },
  ];
}

function swapBoth(
  node: string,
  otherNode: string,
  cell: string,
  otherCell: string,
): readonly StepEvent[] {
  return [
    { type: 'swap', structureId: 'heap', a: node, b: otherNode },
    { type: 'swap', structureId: 'row', a: cell, b: otherCell },
  ];
}

function focus(structureId: string, elementId: string): StepEvent {
  return { type: 'highlight', highlight: { target: ref(structureId, elementId), tone: 'focus' } };
}

function done(structureId: string, elementId: string): StepEvent {
  return { type: 'highlight', highlight: { target: ref(structureId, elementId), tone: 'done' } };
}

function focusBoth(node: string, cell: string): readonly StepEvent[] {
  return [focus('heap', node), focus('row', cell)];
}

function doneBoth(node: string, cell: string): readonly StepEvent[] {
  return [done('heap', node), done('row', cell)];
}

const triageHeap = [9, 7, 8, 3, 5, 2, 6];
const arrivalPile = [2, 5, 3, 9, 7, 6, 8];

export const heapsAndPriorityQueuesLesson: Lesson = {
  slug: 'heaps-and-priority-queues',
  outcomes: [
    'state-the-heap-rule',
    'find-parent-and-children',
    'sift-up-after-insert',
    'sift-down-after-extract',
    'build-in-linear-time',
  ],
  initialScene: { structures: [], pointers: [], highlights: [] },
  steps: [
    {
      id: 'overview',
      kind: 'explain',
      events: [...createHeap(triageHeap), ...doneBoth('n0', 'c9')],
    },
    {
      id: 'the-problem',
      kind: 'problem',
      events: [...focusBoth('n0', 'c9')],
    },
    {
      id: 'the-heap-rule',
      kind: 'explain',
      events: [...focusBoth('n1', 'c7'), ...focusBoth('n3', 'c3'), ...focusBoth('n4', 'c5')],
      check: {
        kind: 'choice',
        id: 'are-siblings-ordered',
        options: ['siblings-free', 'only-the-root', 'left-bigger', 'row-sorted'],
        correct: 'siblings-free',
      },
    },
    {
      id: 'stored-in-an-array',
      kind: 'explain',
      events: [
        { type: 'point', pointer: { id: 'i', label: 'i', target: ref('row', 'c7') } },
        ...focusBoth('n1', 'c7'),
        ...focusBoth('n0', 'c9'),
        ...focusBoth('n3', 'c3'),
        ...focusBoth('n4', 'c5'),
      ],
    },
    {
      id: 'add-at-the-end',
      kind: 'explain',
      events: [
        { type: 'drop-pointer', pointerId: 'i' },
        {
          type: 'add-tree-node',
          structureId: 'heap',
          node: { id: 'n7', value: 10, children: [null, null] },
        },
        { type: 'set-child', structureId: 'heap', parent: 'n3', slot: 0, child: 'n7' },
        { type: 'insert-cell', structureId: 'row', index: 7, cell: { id: 'c10', value: 10 } },
        ...focusBoth('n7', 'c10'),
      ],
      check: {
        kind: 'choice',
        id: 'where-the-newcomer-goes',
        options: ['next-free-place', 'at-the-root', 'sorted-place', 'under-the-least'],
        correct: 'next-free-place',
      },
    },
    {
      id: 'sift-up',
      kind: 'explain',
      events: [...swapBoth('n7', 'n3', 'c3', 'c10'), ...focusBoth('n3', 'c10')],
      check: { kind: 'predict', id: 'first-swap-partner', correct: ref('heap', 'n3') },
    },
    {
      id: 'reach-the-root',
      kind: 'explain',
      events: [
        ...swapBoth('n3', 'n1', 'c10', 'c7'),
        ...swapBoth('n1', 'n0', 'c10', 'c9'),
        ...focusBoth('n0', 'c10'),
      ],
      check: {
        kind: 'order',
        id: 'row-after-the-climb',
        structureId: 'row',
        correct: ['c10', 'c9', 'c8', 'c7', 'c5', 'c2', 'c6', 'c3'],
      },
    },
    {
      id: 'take-the-most-urgent',
      kind: 'explain',
      events: [
        ...swapBoth('n0', 'n7', 'c10', 'c3'),
        { type: 'remove-tree-node', target: ref('heap', 'n7') },
        { type: 'remove-cell', target: ref('row', 'c10') },
        ...focusBoth('n0', 'c3'),
      ],
      check: {
        kind: 'choice',
        id: 'what-fills-the-hole',
        options: ['last-to-root', 'shift-left', 'second-most-severe', 'two-heaps'],
        correct: 'last-to-root',
      },
    },
    {
      id: 'sift-down',
      kind: 'explain',
      events: [
        ...swapBoth('n0', 'n1', 'c3', 'c9'),
        ...swapBoth('n1', 'n3', 'c3', 'c7'),
        ...focusBoth('n3', 'c3'),
      ],
      check: { kind: 'predict', id: 'child-to-swap-with', correct: ref('heap', 'n1') },
    },
    {
      id: 'build-from-a-pile',
      kind: 'explain',
      events: [
        ...removeHeap(),
        ...createHeap(arrivalPile),
        ...doneBoth('n3', 'c9'),
        ...doneBoth('n4', 'c7'),
        ...doneBoth('n5', 'c6'),
        ...doneBoth('n6', 'c8'),
        ...focusBoth('n2', 'c3'),
      ],
    },
    {
      id: 'sift-down-every-parent',
      kind: 'explain',
      events: [
        ...swapBoth('n2', 'n6', 'c3', 'c8'),
        ...swapBoth('n1', 'n3', 'c5', 'c9'),
        ...swapBoth('n0', 'n1', 'c2', 'c9'),
        ...swapBoth('n1', 'n4', 'c2', 'c7'),
        ...doneBoth('n0', 'c9'),
      ],
      check: {
        kind: 'choice',
        id: 'cost-of-heapify',
        options: ['linear', 'n-log-n', 'log-n', 'n-squared'],
        correct: 'linear',
      },
    },
    {
      id: 'triage-preview',
      kind: 'explain',
      events: [
        ...removeHeap(),
        {
          type: 'create',
          structure: {
            kind: 'array',
            id: 'arrivals',
            cells: arrivalPile.map((value, index) => ({ id: `a${String(index)}`, value })),
          },
        },
        done('arrivals', 'a3'),
        done('arrivals', 'a4'),
        done('arrivals', 'a6'),
      ],
    },
    {
      id: 'where-you-meet-it',
      kind: 'explain',
      events: [{ type: 'remove', structureId: 'arrivals' }],
    },
  ],
};
