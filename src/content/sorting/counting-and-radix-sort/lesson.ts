import type { Cell, ElementRef, Lesson, StepEvent } from '@/domain';

const examScores = [3, 5, 1, 3, 0, 5, 2, 3];
const scoreIndexes = [0, 1, 2, 3, 4, 5, 6, 7];
const counterIds = [0, 1, 2, 3, 4, 5];
const marksAfterOnes = [90, 70, 31, 12, 52, 42, 85, 47];
const marksSorted = [12, 31, 42, 47, 52, 70, 85, 90];

function ref(structureId: string, elementId: string): ElementRef {
  return { structureId, elementId };
}

function indexed(prefix: string, values: readonly number[]): readonly Cell[] {
  return values.map((value, index) => ({ id: `${prefix}${String(index)}`, value }));
}

function named(prefix: string, values: readonly number[]): readonly Cell[] {
  return values.map((value) => ({ id: `${prefix}${String(value)}`, value }));
}

function array(id: string, cells: readonly Cell[]): StepEvent {
  return { type: 'create', structure: { kind: 'array', id, cells } };
}

function setValue(structureId: string, elementId: string, value: number): StepEvent {
  return { type: 'set-value', target: ref(structureId, elementId), value };
}

function counter(score: number, value: number): StepEvent {
  return setValue('counts', `k${String(score)}`, value);
}

function start(score: number, value: number): StepEvent {
  return setValue('starts', `k${String(score)}`, value);
}

function mark(
  structureId: string,
  prefix: string,
  ids: readonly number[],
  tone: 'focus' | 'done' | 'compare',
): readonly StepEvent[] {
  return ids.map((id): StepEvent => ({
    type: 'highlight',
    highlight: { target: ref(structureId, `${prefix}${String(id)}`), tone },
  }));
}

function marksRow(values: readonly number[]): readonly StepEvent[] {
  return [{ type: 'remove', structureId: 'marks' }, array('marks', named('m', values))];
}

export const countingAndRadixSortLesson: Lesson = {
  slug: 'counting-and-radix-sort',
  outcomes: [
    'count-each-score',
    'rebuild-the-sorted-row',
    'place-with-running-totals',
    'sort-digit-by-digit',
    'state-when-counting-wins',
  ],
  initialScene: { structures: [], pointers: [], highlights: [] },
  steps: [
    {
      id: 'overview',
      kind: 'explain',
      events: [
        array('sample-scores', indexed('x', [0, 1, 1, 2, 2])),
        array('sample-counts', indexed('y', [1, 2, 2])),
      ],
    },
    {
      id: 'the-problem',
      kind: 'problem',
      events: [
        { type: 'remove', structureId: 'sample-scores' },
        { type: 'remove', structureId: 'sample-counts' },
        array('scores', indexed('a', examScores)),
      ],
    },
    {
      id: 'make-the-counters',
      kind: 'explain',
      events: [
        array(
          'counts',
          counterIds.map((id) => ({ id: `k${String(id)}`, value: 0 })),
        ),
        counter(3, 1),
        counter(5, 1),
        counter(1, 1),
        counter(3, 2),
        ...mark('scores', 'a', [0, 1, 2, 3], 'done'),
      ],
      check: {
        kind: 'choice',
        id: 'how-many-counters',
        options: ['one-oh-one', 'one-hundred', 'one-per-student', 'a-single-counter'],
        correct: 'one-oh-one',
      },
    },
    {
      id: 'tally-the-rest',
      kind: 'explain',
      events: [
        counter(0, 1),
        counter(5, 2),
        counter(2, 1),
        counter(3, 3),
        ...mark('scores', 'a', [4, 5, 6, 7], 'done'),
      ],
      check: { kind: 'predict', id: 'counter-for-fifth-score', correct: ref('counts', 'k0') },
    },
    {
      id: 'read-the-counts-out',
      kind: 'explain',
      events: [array('sorted', indexed('b', [0, 1, 2, 3, 3, 3, 5, 5]))],
      check: {
        kind: 'choice',
        id: 'times-score-four-is-written',
        options: ['zero-times', 'once', 'four-times', 'stops-at-zero'],
        correct: 'zero-times',
      },
    },
    {
      id: 'running-totals',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'sorted' },
        array('starts', indexed('k', [0, 1, 2, 3, 6, 6])),
      ],
      check: {
        kind: 'choice',
        id: 'where-the-fives-start',
        options: ['place-six', 'place-five', 'place-two', 'place-eight'],
        correct: 'place-six',
      },
    },
    {
      id: 'place-left-to-right',
      kind: 'explain',
      events: [
        start(3, 4),
        start(5, 7),
        start(1, 2),
        start(3, 5),
        ...mark('scores', 'a', [0, 1, 2, 3], 'done'),
      ],
      check: {
        kind: 'choice',
        id: 'which-tied-student-comes-first',
        options: ['the-earlier-one', 'the-later-one', 'neither-survives', 'alphabetical'],
        correct: 'the-earlier-one',
      },
    },
    {
      id: 'cost-and-limit',
      kind: 'explain',
      events: [
        ...mark('scores', 'a', scoreIndexes, 'focus'),
        ...mark('counts', 'k', counterIds, 'compare'),
      ],
      check: {
        kind: 'choice',
        id: 'counting-sort-cost',
        options: ['n-plus-k', 'n-log-n', 'n-times-k', 'n-only'],
        correct: 'n-plus-k',
      },
    },
    {
      id: 'sort-by-digits',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'scores' },
        { type: 'remove', structureId: 'counts' },
        { type: 'remove', structureId: 'starts' },
        array('marks', named('m', [47, 90, 12, 85, 52, 31, 42, 70])),
      ],
      check: {
        kind: 'choice',
        id: 'which-digit-first',
        options: ['ones-digit', 'tens-digit', 'any-digit', 'whole-score'],
        correct: 'ones-digit',
      },
    },
    {
      id: 'ones-digit-pass',
      kind: 'explain',
      events: marksRow(marksAfterOnes),
      check: {
        kind: 'order',
        id: 'marks-after-the-ones-pass',
        structureId: 'marks',
        correct: marksAfterOnes.map((value) => `m${String(value)}`),
      },
    },
    {
      id: 'tens-digit-pass',
      kind: 'explain',
      events: [...marksRow(marksSorted), ...mark('marks', 'm', marksSorted, 'done')],
      check: {
        kind: 'choice',
        id: 'tied-tens-order',
        options: ['forty-two-first', 'forty-seven-first', 'either-order', 'swap-places'],
        correct: 'forty-two-first',
      },
    },
    {
      id: 'sort-scores-preview',
      kind: 'explain',
      events: [
        { type: 'remove', structureId: 'marks' },
        array('exam', indexed('e', [88, 100, 0, 73, 88, 45, 0, 100])),
      ],
    },
    {
      id: 'where-you-meet-it',
      kind: 'explain',
      events: [{ type: 'remove', structureId: 'exam' }],
    },
  ],
};
