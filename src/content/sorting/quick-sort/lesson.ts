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

function indexedArray(id: string, prefix: string, values: readonly number[]): StepEvent {
  return {
    type: 'create',
    structure: {
      kind: 'array',
      id,
      cells: values.map((value, index) => ({ id: `${prefix}${String(index)}`, value })),
    },
  };
}

function swap(structureId: string, a: string, b: string): StepEvent {
  return { type: 'swap', structureId, a, b };
}

function focus(structureId: string, elementId: string): StepEvent {
  return { type: 'highlight', highlight: { target: ref(structureId, elementId), tone: 'focus' } };
}

function done(structureId: string, elementId: string): StepEvent {
  return { type: 'highlight', highlight: { target: ref(structureId, elementId), tone: 'done' } };
}

function moveStore(elementId: string): StepEvent {
  return { type: 'move-pointer', pointerId: 'store', target: ref('tickets', elementId) };
}

function moveScan(elementId: string): StepEvent {
  return { type: 'move-pointer', pointerId: 'scan', target: ref('tickets', elementId) };
}

export const quickSortLesson: Lesson = {
  slug: 'quick-sort',
  outcomes: [
    'trace-one-partition',
    'place-the-pivot',
    'sort-each-side',
    'find-the-worst-case',
    'pick-a-random-pivot',
  ],
  initialScene: { structures: [], pointers: [], highlights: [] },
  steps: [
    {
      id: 'overview',
      kind: 'explain',
      events: [array('sample', 's', [2, 1, 3, 5, 4]), done('sample', 's3')],
    },
    {
      id: 'the-problem',
      kind: 'problem',
      events: [
        { type: 'remove', structureId: 'sample' },
        array('tickets', 't', [6, 3, 8, 1, 7, 2, 5, 4]),
      ],
    },
    {
      id: 'choose-the-pivot',
      kind: 'explain',
      events: [focus('tickets', 't4')],
      check: {
        kind: 'choice',
        id: 'where-the-pivot-lands',
        options: ['final-place', 'far-left', 'the-middle', 'stays-last'],
        correct: 'final-place',
      },
    },
    {
      id: 'start-the-scan',
      kind: 'explain',
      events: [
        focus('tickets', 't4'),
        { type: 'point', pointer: { id: 'store', label: 'store', target: ref('tickets', 't6') } },
        { type: 'point', pointer: { id: 'scan', label: 'scan', target: ref('tickets', 't6') } },
        moveScan('t3'),
      ],
    },
    {
      id: 'low-ticket-swaps-in',
      kind: 'explain',
      events: [
        swap('tickets', 't6', 't3'),
        moveStore('t6'),
        moveScan('t1'),
        focus('tickets', 't4'),
        done('tickets', 't3'),
      ],
      check: {
        kind: 'choice',
        id: 'what-to-do-with-a-low-ticket',
        options: ['swap-and-advance', 'leave-it', 'send-to-pivot', 'swap-with-pivot'],
        correct: 'swap-and-advance',
      },
    },
    {
      id: 'the-low-side-grows',
      kind: 'explain',
      events: [
        swap('tickets', 't6', 't1'),
        moveStore('t8'),
        moveScan('t7'),
        focus('tickets', 't4'),
        done('tickets', 't3'),
        done('tickets', 't1'),
      ],
      check: { kind: 'predict', id: 'store-after-the-swap', correct: ref('tickets', 't8') },
    },
    {
      id: 'place-the-pivot',
      kind: 'explain',
      events: [
        swap('tickets', 't8', 't2'),
        moveStore('t6'),
        { type: 'drop-pointer', pointerId: 'scan' },
        swap('tickets', 't6', 't4'),
        { type: 'drop-pointer', pointerId: 'store' },
        done('tickets', 't4'),
      ],
      check: {
        kind: 'order',
        id: 'row-after-the-partition',
        structureId: 'tickets',
        correct: ['t3', 't1', 't2', 't4', 't7', 't8', 't5', 't6'],
      },
    },
    {
      id: 'two-smaller-problems',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'tickets' },
        array('low-side', 'l', [3, 1, 2]),
        array('placed', 'p', [4]),
        array('high-side', 'h', [7, 8, 5, 6]),
        done('placed', 'p4'),
      ],
      check: {
        kind: 'choice',
        id: 'what-is-left-to-sort',
        options: ['both-sides', 'whole-row', 'high-side-only', 'nothing-left'],
        correct: 'both-sides',
      },
    },
    {
      id: 'sort-each-side',
      kind: 'explain',
      events: [
        swap('low-side', 'l3', 'l1'),
        swap('low-side', 'l3', 'l2'),
        swap('high-side', 'h7', 'h5'),
        swap('high-side', 'h8', 'h6'),
        done('low-side', 'l1'),
        done('low-side', 'l2'),
        done('low-side', 'l3'),
        done('high-side', 'h5'),
        done('high-side', 'h6'),
      ],
    },
    {
      id: 'the-worst-case',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'low-side' },
        { type: 'remove', structureId: 'placed' },
        { type: 'remove', structureId: 'high-side' },
        array('sorted-row', 'w', [1, 2, 3, 4, 5, 6, 7, 8]),
        focus('sorted-row', 'w8'),
      ],
      check: {
        kind: 'choice',
        id: 'cost-on-sorted-input',
        options: ['n-squared', 'n-log-n', 'n-linear', 'log-n'],
        correct: 'n-squared',
      },
    },
    {
      id: 'a-random-pivot',
      kind: 'explain',
      events: [swap('sorted-row', 'w4', 'w8'), focus('sorted-row', 'w4')],
      check: {
        kind: 'choice',
        id: 'what-random-buys',
        options: ['no-bad-input', 'worst-case-gone', 'faster-pass', 'only-sorted-input'],
        correct: 'no-bad-input',
      },
    },
    {
      id: 'triage-preview',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'sorted-row' },
        indexedArray('priorities', 'r', [2, 0, 1, 0, 2, 1, 0]),
      ],
    },
    {
      id: 'where-you-meet-it',
      kind: 'explain',
      events: [{ type: 'remove', structureId: 'priorities' }],
    },
  ],
};
