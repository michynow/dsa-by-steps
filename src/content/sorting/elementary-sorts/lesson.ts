import type { Cell, ElementRef, Lesson, StepEvent } from '@/domain';

const scores: Readonly<Record<string, string>> = {
  bo: 'Bo 90',
  cy: 'Cy 80',
  di: 'Di 80',
  fay: 'Fay 75',
  ana: 'Ana 70',
  ed: 'Ed 60',
};

const sortedIds = ['bo', 'cy', 'di', 'fay', 'ana', 'ed'];
const matchDayIds = ['cy', 'di', 'bo', 'ed', 'ana', 'fay'];
const nearlySortedIds = ['bo', 'cy', 'di', 'ana', 'fay', 'ed'];

function cells(ids: readonly string[]): readonly Cell[] {
  return ids.map((id) => ({ id, value: scores[id] ?? '' }));
}

function player(id: string): ElementRef {
  return { structureId: 'board', elementId: id };
}

function createBoard(ids: readonly string[]): readonly StepEvent[] {
  return [
    { type: 'remove', structureId: 'board' },
    { type: 'create', structure: { kind: 'array', id: 'board', cells: cells(ids) } },
  ];
}

function swap(a: string, b: string): StepEvent {
  return { type: 'swap', structureId: 'board', a, b };
}

function mark(ids: readonly string[], tone: 'focus' | 'done'): readonly StepEvent[] {
  return ids.map((id): StepEvent => ({
    type: 'highlight',
    highlight: { target: player(id), tone },
  }));
}

export const elementarySortsLesson: Lesson = {
  slug: 'elementary-sorts',
  outcomes: [
    'trace-a-bubble-pass',
    'trace-selection-sort',
    'insert-into-the-sorted-part',
    'keep-ties-in-order',
    'compare-best-and-worst-case',
  ],
  initialScene: { structures: [], pointers: [], highlights: [] },
  steps: [
    {
      id: 'overview',
      kind: 'explain',
      events: [
        { type: 'create', structure: { kind: 'array', id: 'board', cells: cells(sortedIds) } },
        ...mark(sortedIds, 'done'),
      ],
    },
    {
      id: 'the-problem',
      kind: 'problem',
      events: createBoard(matchDayIds),
    },
    {
      id: 'bubble-pass',
      kind: 'explain',
      events: [swap('di', 'bo'), swap('ed', 'ana'), swap('ed', 'fay'), ...mark(['ed'], 'done')],
      check: {
        kind: 'order',
        id: 'board-after-one-bubble-pass',
        structureId: 'board',
        correct: ['cy', 'bo', 'di', 'ana', 'fay', 'ed'],
      },
    },
    {
      id: 'second-bubble-pass',
      kind: 'explain',
      events: [swap('cy', 'bo'), swap('ana', 'fay'), ...mark(['ed'], 'done')],
      check: {
        kind: 'choice',
        id: 'cost-of-bubble-sort',
        options: ['quadratic', 'about-two-n', 'n-log-n', 'one-pass'],
        correct: 'quadratic',
      },
    },
    {
      id: 'selection-first-swap',
      kind: 'explain',
      events: [...createBoard(matchDayIds), swap('cy', 'bo'), ...mark(['bo'], 'done')],
    },
    {
      id: 'selection-keeps-going',
      kind: 'explain',
      events: [
        swap('ed', 'fay'),
        ...mark(
          sortedIds.filter((id) => id !== 'cy'),
          'done',
        ),
      ],
      check: { kind: 'predict', id: 'second-place-pick', correct: player('di') },
    },
    {
      id: 'insertion-idea',
      kind: 'explain',
      events: [...createBoard(matchDayIds), ...mark(['cy'], 'done')],
    },
    {
      id: 'insert-a-tie',
      kind: 'explain',
      events: mark(['di'], 'done'),
      check: {
        kind: 'choice',
        id: 'where-the-tie-lands',
        options: ['stays-behind', 'jumps-ahead', 'passes-equal', 'any-order'],
        correct: 'stays-behind',
      },
    },
    {
      id: 'insert-the-leader',
      kind: 'explain',
      events: [swap('bo', 'di'), swap('bo', 'cy'), ...mark(['bo', 'cy', 'di'], 'done')],
      check: {
        kind: 'order',
        id: 'board-after-the-leader-is-inserted',
        structureId: 'board',
        correct: ['bo', 'cy', 'di', 'ed', 'ana', 'fay'],
      },
    },
    {
      id: 'insertion-finishes',
      kind: 'explain',
      events: [
        swap('ana', 'ed'),
        swap('fay', 'ed'),
        swap('fay', 'ana'),
        ...mark(sortedIds, 'done'),
      ],
      check: { kind: 'predict', id: 'player-in-front-of-fay', correct: player('di') },
    },
    {
      id: 'nearly-sorted-board',
      kind: 'explain',
      events: [...createBoard(nearlySortedIds), ...mark(['fay'], 'focus')],
      check: {
        kind: 'choice',
        id: 'cost-on-a-nearly-sorted-board',
        options: ['linear', 'always-quadratic', 'n-log-n', 'constant'],
        correct: 'linear',
      },
    },
    {
      id: 'rank-players-in-practice',
      kind: 'explain',
      events: [],
    },
    {
      id: 'where-you-meet-it',
      kind: 'explain',
      events: [],
    },
  ],
};
