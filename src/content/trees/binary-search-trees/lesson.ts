import type { ElementRef, Lesson, StepEvent, TreeNode } from '@/domain';

function ref(structureId: string, elementId: string): ElementRef {
  return { structureId, elementId };
}

function node(
  value: number,
  left: string | null = null,
  right: string | null = null,
): TreeNode {
  return { id: `n${String(value)}`, value, children: [left, right] };
}

function shelfNodes(): readonly TreeNode[] {
  return [
    node(50, 'n30', 'n70'),
    node(30, 'n20', 'n40'),
    node(70, 'n60', 'n80'),
    node(20),
    node(40),
    node(60),
    node(80),
  ];
}

function tree(id: string, nodes: readonly TreeNode[], root: string): StepEvent {
  return { type: 'create', structure: { kind: 'tree', id, nodes, root } };
}

function highlight(
  structureId: string,
  elementId: string,
  tone: 'focus' | 'compare' | 'done' | 'error',
): StepEvent {
  return { type: 'highlight', highlight: { target: ref(structureId, elementId), tone } };
}

function walkAt(elementId: string): StepEvent {
  return { type: 'move-pointer', pointerId: 'walk', target: ref('shelf', elementId) };
}

const sortedRead = [20, 30, 40, 50, 60, 70, 75, 80];

export const binarySearchTreesLesson: Lesson = {
  slug: 'binary-search-trees',
  outcomes: [
    'state-the-ordering-rule',
    'trace-search-and-insert',
    'delete-in-all-three-cases',
    'read-sorted-order',
    'state-the-cost',
  ],
  initialScene: { structures: [], pointers: [], highlights: [] },
  steps: [
    {
      id: 'overview',
      kind: 'explain',
      events: [
        tree('sample', [node(20, 'n10', 'n30'), node(10), node(30)], 'n20'),
        highlight('sample', 'n20', 'focus'),
      ],
    },
    {
      id: 'the-problem',
      kind: 'problem',
      events: [
        { type: 'remove', structureId: 'sample' },
        tree('shelf', shelfNodes(), 'n50'),
      ],
    },
    {
      id: 'search-walks-down',
      kind: 'explain',
      events: [
        highlight('shelf', 'n50', 'compare'),
        {
          type: 'point',
          pointer: { id: 'walk', label: 'walk', target: ref('shelf', 'n70') },
        },
      ],
      check: { kind: 'predict', id: 'next-node-in-the-search', correct: ref('shelf', 'n70') },
    },
    {
      id: 'search-finds-it',
      kind: 'explain',
      events: [walkAt('n60'), highlight('shelf', 'n60', 'done')],
      check: {
        kind: 'choice',
        id: 'search-cost-in-a-fuller-shelf',
        options: ['four-rows', 'half-the-books', 'every-book', 'still-three'],
        correct: 'four-rows',
      },
    },
    {
      id: 'insert-a-book',
      kind: 'explain',
      events: [
        walkAt('n80'),
        { type: 'add-tree-node', structureId: 'shelf', node: node(75) },
        { type: 'set-child', structureId: 'shelf', parent: 'n80', slot: 0, child: 'n75' },
        highlight('shelf', 'n75', 'done'),
      ],
      check: { kind: 'predict', id: 'where-the-new-book-hangs', correct: ref('shelf', 'n80') },
    },
    {
      id: 'read-in-order',
      kind: 'explain',
      events: [
        { type: 'drop-pointer', pointerId: 'walk' },
        {
          type: 'create',
          structure: {
            kind: 'array',
            id: 'read-out',
            cells: sortedRead.map((value) => ({ id: `r${String(value)}`, value })),
          },
        },
      ],
      check: {
        kind: 'order',
        id: 'books-in-shelf-order',
        structureId: 'shelf',
        correct: ['n20', 'n30', 'n40', 'n50', 'n60', 'n70', 'n75', 'n80'],
      },
    },
    {
      id: 'delete-a-leaf',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'read-out' },
        { type: 'remove-tree-node', target: ref('shelf', 'n20') },
      ],
      check: {
        kind: 'choice',
        id: 'removing-a-leaf',
        options: ['cut-the-link', 'promote-a-neighbour', 'copy-and-remove-parent', 'rebuild-the-shelf'],
        correct: 'cut-the-link',
      },
    },
    {
      id: 'delete-one-child',
      kind: 'explain',
      events: [
        { type: 'set-child', structureId: 'shelf', parent: 'n70', slot: 1, child: 'n75' },
        { type: 'remove-tree-node', target: ref('shelf', 'n80') },
      ],
      check: {
        kind: 'choice',
        id: 'removing-a-book-with-one-child',
        options: ['link-parent-to-child', 'remove-both', 'leave-a-gap', 'promote-to-root'],
        correct: 'link-parent-to-child',
      },
    },
    {
      id: 'delete-two-children',
      kind: 'explain',
      events: [
        highlight('shelf', 'n50', 'error'),
        {
          type: 'point',
          pointer: { id: 'walk', label: 'walk', target: ref('shelf', 'n60') },
        },
      ],
      check: { kind: 'predict', id: 'which-book-takes-the-place', correct: ref('shelf', 'n60') },
    },
    {
      id: 'copy-the-successor',
      kind: 'explain',
      events: [
        { type: 'set-value', target: ref('shelf', 'n50'), value: 60 },
        { type: 'remove-tree-node', target: ref('shelf', 'n60') },
        highlight('shelf', 'n50', 'done'),
      ],
    },
    {
      id: 'sorted-donations',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'shelf' },
        tree(
          'donations',
          [
            node(10, null, 'n20'),
            node(20, null, 'n30'),
            node(30, null, 'n40'),
            node(40, null, 'n50'),
            node(50),
          ],
          'n10',
        ),
      ],
    },
    {
      id: 'validate-preview',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'donations' },
        tree(
          'preview',
          [
            node(50, 'n30', 'n70'),
            node(30, 'n20', 'n60'),
            node(70),
            node(20),
            node(60),
          ],
          'n50',
        ),
        highlight('preview', 'n60', 'error'),
      ],
      check: {
        kind: 'choice',
        id: 'search-in-a-chain',
        options: ['every-book', 'half-the-books', 'log-n', 'one-look'],
        correct: 'every-book',
      },
    },
    {
      id: 'where-you-meet-it',
      kind: 'explain',
      events: [{ type: 'remove', structureId: 'preview' }],
    },
  ],
};
