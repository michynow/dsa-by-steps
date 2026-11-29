import type { ElementRef, Lesson, StepEvent, TreeNode } from '@/domain';

function ref(structureId: string, elementId: string): ElementRef {
  return { structureId, elementId };
}

function node(
  id: string,
  value: number,
  left: string | null = null,
  right: string | null = null,
): TreeNode {
  return { id, value, children: [left, right] };
}

function tree(id: string, root: string, nodes: readonly TreeNode[]): StepEvent {
  return { type: 'create', structure: { kind: 'tree', id, nodes, root } };
}

function setChild(
  structureId: string,
  parent: string,
  slot: number,
  child: string | null,
): StepEvent {
  return { type: 'set-child', structureId, parent, slot, child };
}

function setRoot(structureId: string, root: string): StepEvent {
  return { type: 'set-root', structureId, root };
}

function mark(structureId: string, elementId: string, tone: 'focus' | 'done' | 'error'): StepEvent {
  return { type: 'highlight', highlight: { target: ref(structureId, elementId), tone } };
}

const clear: StepEvent = { type: 'clear-highlights' };

function rotateLeft(
  structureId: string,
  top: string,
  pivot: string,
  inner: string | null,
  above: { readonly parent: string; readonly slot: number } | null,
): readonly StepEvent[] {
  return [
    setChild(structureId, top, 1, inner),
    setChild(structureId, pivot, 0, top),
    above === null
      ? setRoot(structureId, pivot)
      : setChild(structureId, above.parent, above.slot, pivot),
  ];
}

function rotateRight(
  structureId: string,
  top: string,
  pivot: string,
  inner: string | null,
  above: { readonly parent: string; readonly slot: number } | null,
): readonly StepEvent[] {
  return [
    setChild(structureId, top, 0, inner),
    setChild(structureId, pivot, 1, top),
    above === null
      ? setRoot(structureId, pivot)
      : setChild(structureId, above.parent, above.slot, pivot),
  ];
}

export const balancedTreesLesson: Lesson = {
  slug: 'balanced-trees',
  outcomes: [
    'read-balance-factors',
    'pick-the-rotation',
    'trace-a-rotation',
    'explain-log-height',
    'check-balance-in-one-pass',
  ],
  initialScene: { structures: [], pointers: [], highlights: [] },
  steps: [
    {
      id: 'overview',
      kind: 'explain',
      events: [
        tree('sample', 'o20', [
          node('o20', 20, 'o10', 'o30'),
          node('o10', 10, 'o5'),
          node('o30', 30),
          node('o5', 5),
        ]),
        mark('sample', 'o20', 'done'),
      ],
    },
    {
      id: 'the-problem',
      kind: 'problem',
      events: [
        { type: 'remove', structureId: 'sample' },
        tree('shelf', 'k10', [
          node('k10', 10, null, 'k20'),
          node('k20', 20, null, 'k30'),
          node('k30', 30, null, 'k40'),
          node('k40', 40, null, 'k50'),
          node('k50', 50, null, 'k60'),
          node('k60', 60),
        ]),
      ],
    },
    {
      id: 'balance-factor',
      kind: 'explain',
      events: [mark('shelf', 'k40', 'error')],
      check: {
        kind: 'choice',
        id: 'balance-factor-of-forty',
        options: ['minus-two', 'plus-two', 'minus-three', 'minus-one'],
        correct: 'minus-two',
      },
    },
    {
      id: 'spot-the-lean',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'shelf' },
        tree('avl', 'a20', [
          node('a20', 20, 'a10', 'a40'),
          node('a10', 10),
          node('a40', 40, 'a30', 'a50'),
          node('a30', 30),
          node('a50', 50, null, 'a60'),
          node('a60', 60),
        ]),
        mark('avl', 'a20', 'error'),
      ],
    },
    {
      id: 'rotate-left',
      kind: 'explain',
      events: [...rotateLeft('avl', 'a20', 'a40', 'a30', null), mark('avl', 'a40', 'done')],
      check: { kind: 'predict', id: 'new-root-after-left-rotation', correct: ref('avl', 'a40') },
    },
    {
      id: 'spot-the-left-lean',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'avl' },
        tree('left-heavy', 'l50', [
          node('l50', 50, 'l30', 'l60'),
          node('l30', 30, 'l20', 'l40'),
          node('l60', 60),
          node('l20', 20, 'l10'),
          node('l40', 40),
          node('l10', 10),
        ]),
        mark('left-heavy', 'l50', 'error'),
      ],
    },
    {
      id: 'rotate-right',
      kind: 'explain',
      events: [
        ...rotateRight('left-heavy', 'l50', 'l30', 'l40', null),
        mark('left-heavy', 'l30', 'done'),
      ],
      check: {
        kind: 'order',
        id: 'in-order-of-the-shelf',
        structureId: 'left-heavy',
        correct: ['l10', 'l20', 'l30', 'l40', 'l50', 'l60'],
      },
    },
    {
      id: 'spot-the-zigzag',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'left-heavy' },
        tree('zigzag', 'z50', [
          node('z50', 50, 'z20', 'z60'),
          node('z20', 20, 'z10', 'z30'),
          node('z60', 60),
          node('z10', 10),
          node('z30', 30, 'z25'),
          node('z25', 25),
        ]),
        mark('zigzag', 'z50', 'error'),
      ],
    },
    {
      id: 'two-rotations',
      kind: 'explain',
      events: [
        ...rotateLeft('zigzag', 'z20', 'z30', 'z25', { parent: 'z50', slot: 0 }),
        mark('zigzag', 'z30', 'focus'),
        clear,
        ...rotateRight('zigzag', 'z50', 'z30', null, null),
        mark('zigzag', 'z30', 'done'),
      ],
      check: { kind: 'predict', id: 'new-root-after-two-rotations', correct: ref('zigzag', 'z30') },
    },
    {
      id: 'the-mirror-zigzag',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'zigzag' },
        tree('mirror', 'r20', [
          node('r20', 20, 'r10', 'r50'),
          node('r10', 10),
          node('r50', 50, 'r30', 'r60'),
          node('r30', 30, null, 'r45'),
          node('r60', 60),
          node('r45', 45),
        ]),
        mark('mirror', 'r20', 'error'),
        ...rotateRight('mirror', 'r50', 'r30', 'r45', { parent: 'r20', slot: 1 }),
        clear,
        ...rotateLeft('mirror', 'r20', 'r30', null, null),
        mark('mirror', 'r30', 'done'),
      ],
      check: {
        kind: 'choice',
        id: 'fix-for-right-left',
        options: ['right-then-left', 'left-only', 'left-then-right', 'right-only'],
        correct: 'right-then-left',
      },
    },
    {
      id: 'why-log-n',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'mirror' },
        tree('sparse', 's5', [
          node('s5', 5, 's3', 's6'),
          node('s3', 3, 's2', 's4'),
          node('s6', 6, null, 's7'),
          node('s2', 2, 's1'),
          node('s4', 4),
          node('s7', 7),
          node('s1', 1),
        ]),
        mark('sparse', 's5', 'focus'),
      ],
      check: {
        kind: 'choice',
        id: 'sparsest-tree-of-height-four',
        options: ['seven-nodes', 'six-nodes', 'fifteen-nodes', 'eight-nodes'],
        correct: 'seven-nodes',
      },
    },
    {
      id: 'check-preview',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'sparse' },
        tree('inspect', 'i50', [
          node('i50', 50, 'i30', 'i70'),
          node('i30', 30, 'i20'),
          node('i70', 70),
          node('i20', 20, 'i10'),
          node('i10', 10),
        ]),
        mark('inspect', 'i30', 'error'),
      ],
      check: {
        kind: 'choice',
        id: 'cost-of-recomputing-heights',
        options: ['quadratic', 'n-log-n', 'linear', 'logarithmic'],
        correct: 'quadratic',
      },
    },
    {
      id: 'where-you-meet-it',
      kind: 'explain',
      events: [{ type: 'remove', structureId: 'inspect' }],
    },
  ],
};
