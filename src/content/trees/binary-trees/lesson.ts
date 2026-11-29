import type { Cell, ElementRef, Lesson, StepEvent, TreeNode } from '@/domain';

function ref(structureId: string, elementId: string): ElementRef {
  return { structureId, elementId };
}

function node(id: string, value: number, left: string | null, right: string | null): TreeNode {
  return { id, value, children: [left, right] };
}

function leaf(id: string, value: number): TreeNode {
  return node(id, value, null, null);
}

const sampleTree: StepEvent = {
  type: 'create',
  structure: {
    kind: 'tree',
    id: 'sample',
    nodes: [node('s3', 3, 's1', 's2'), leaf('s1', 1), leaf('s2', 2)],
    root: 's3',
  },
};

const bracketTree: StepEvent = {
  type: 'create',
  structure: {
    kind: 'tree',
    id: 'bracket',
    nodes: [
      node('m7', 7, 'm3', 'm6'),
      node('m3', 3, 'm1', 'm2'),
      node('m6', 6, 'm4', 'm5'),
      leaf('m1', 1),
      leaf('m2', 2),
      leaf('m4', 4),
      leaf('m5', 5),
    ],
    root: 'm7',
  },
};

function match(id: string): ElementRef {
  return ref('bracket', id);
}

function mark(id: string): StepEvent {
  return { type: 'highlight', highlight: { target: match(id), tone: 'focus' } };
}

function done(id: string): StepEvent {
  return { type: 'highlight', highlight: { target: match(id), tone: 'done' } };
}

function startAt(id: string): StepEvent {
  return { type: 'point', pointer: { id: 'here', label: 'here', target: match(id) } };
}

function goTo(id: string): StepEvent {
  return { type: 'move-pointer', pointerId: 'here', target: match(id) };
}

function visit(id: string): readonly StepEvent[] {
  return [goTo(id), done(id)];
}

const stopWalking: StepEvent = { type: 'drop-pointer', pointerId: 'here' };

function waiting(id: string, value: number): Cell {
  return { id: `w${id}`, value };
}

function enqueue(id: string, value: number): StepEvent {
  return { type: 'enqueue', structureId: 'line', cell: waiting(id, value) };
}

const dequeue: StepEvent = { type: 'dequeue', structureId: 'line' };

function takeFront(
  id: string,
  children: readonly (readonly [string, number])[],
): readonly StepEvent[] {
  return [dequeue, ...visit(`m${id}`), ...children.map(([child, value]) => enqueue(child, value))];
}

function row(id: string, values: readonly number[]): StepEvent {
  return {
    type: 'create',
    structure: {
      kind: 'array',
      id,
      cells: values.map((value) => ({ id: `r${String(value)}`, value })),
    },
  };
}

export const binaryTreesLesson: Lesson = {
  slug: 'binary-trees',
  outcomes: [
    'name-the-parts',
    'measure-depth-and-height',
    'trace-the-depth-first-walks',
    'trace-level-order',
    'state-the-cost',
  ],
  initialScene: { structures: [], pointers: [], highlights: [] },
  steps: [
    { id: 'overview', kind: 'explain', events: [sampleTree] },
    {
      id: 'the-problem',
      kind: 'problem',
      events: [{ type: 'remove', structureId: 'sample' }, bracketTree],
    },
    {
      id: 'parents-and-children',
      kind: 'explain',
      events: [
        mark('m6'),
        { type: 'highlight', highlight: { target: match('m4'), tone: 'compare' } },
        { type: 'highlight', highlight: { target: match('m5'), tone: 'compare' } },
      ],
      check: { kind: 'predict', id: 'parent-of-four-and-five', correct: match('m6') },
    },
    {
      id: 'depth-and-height',
      kind: 'explain',
      events: [mark('m7'), mark('m6'), mark('m5')],
      check: {
        kind: 'choice',
        id: 'depth-of-match-five',
        options: ['two-lines', 'three-matches', 'one-step', 'match-number'],
        correct: 'two-lines',
      },
    },
    {
      id: 'a-subtree-is-a-tree',
      kind: 'explain',
      events: [mark('m3'), mark('m1'), mark('m2')],
      check: {
        kind: 'choice',
        id: 'matches-in-a-subtree',
        options: ['three-matches', 'two-children-only', 'four-with-parent', 'one-match'],
        correct: 'three-matches',
      },
    },
    {
      id: 'pre-order',
      kind: 'explain',
      events: [
        startAt('m7'),
        done('m7'),
        ...visit('m3'),
        ...visit('m1'),
        goTo('m3'),
        ...visit('m2'),
        goTo('m3'),
        goTo('m7'),
        ...visit('m6'),
        ...visit('m4'),
        goTo('m6'),
        ...visit('m5'),
        stopWalking,
      ],
      check: { kind: 'predict', id: 'third-in-pre-order', correct: match('m1') },
    },
    {
      id: 'in-order',
      kind: 'explain',
      events: [
        startAt('m7'),
        goTo('m3'),
        ...visit('m1'),
        ...visit('m3'),
        ...visit('m2'),
        goTo('m3'),
        ...visit('m7'),
        goTo('m6'),
        ...visit('m4'),
        ...visit('m6'),
        ...visit('m5'),
        stopWalking,
      ],
      check: {
        kind: 'order',
        id: 'in-order-sequence',
        structureId: 'bracket',
        correct: ['m1', 'm3', 'm2', 'm7', 'm4', 'm6', 'm5'],
      },
    },
    {
      id: 'post-order',
      kind: 'explain',
      events: [
        startAt('m7'),
        goTo('m3'),
        ...visit('m1'),
        goTo('m3'),
        ...visit('m2'),
        ...visit('m3'),
        goTo('m7'),
        goTo('m6'),
        ...visit('m4'),
        goTo('m6'),
        ...visit('m5'),
        ...visit('m6'),
        ...visit('m7'),
        stopWalking,
      ],
      check: {
        kind: 'choice',
        id: 'first-in-post-order',
        options: ['leftmost-leaf', 'the-root', 'left-child-of-root', 'pre-order-backwards'],
        correct: 'leftmost-leaf',
      },
    },
    {
      id: 'level-order-queue',
      kind: 'explain',
      events: [
        { type: 'create', structure: { kind: 'queue', id: 'line', items: [waiting('7', 7)] } },
        startAt('m7'),
        ...takeFront('7', [
          ['3', 3],
          ['6', 6],
        ]),
        ...takeFront('3', [
          ['1', 1],
          ['2', 2],
        ]),
      ],
    },
    {
      id: 'finish-the-rows',
      kind: 'explain',
      events: [
        done('m7'),
        done('m3'),
        ...takeFront('6', [
          ['4', 4],
          ['5', 5],
        ]),
        ...takeFront('1', []),
        ...takeFront('2', []),
        ...takeFront('4', []),
        ...takeFront('5', []),
        stopWalking,
      ],
      check: { kind: 'predict', id: 'next-in-the-queue', correct: match('m6') },
    },
    {
      id: 'cost-of-a-walk',
      kind: 'explain',
      events: [{ type: 'remove', structureId: 'line' }],
      check: {
        kind: 'choice',
        id: 'cost-of-a-traversal',
        options: ['n-once-each', 'height-only', 'n-log-n', 'n-squared'],
        correct: 'n-once-each',
      },
    },
    {
      id: 'rows-preview',
      kind: 'explain',
      events: [
        row('row-final', [7]),
        row('row-semifinals', [3, 6]),
        row('row-first-round', [1, 2, 4, 5]),
      ],
    },
    {
      id: 'where-you-meet-it',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'row-final' },
        { type: 'remove', structureId: 'row-semifinals' },
        { type: 'remove', structureId: 'row-first-round' },
      ],
    },
  ],
};
