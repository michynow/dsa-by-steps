import { useEffect, useRef, useState } from 'react';
import { canReveal, checkKey, checkStateOf, judge, recordVerdict, reveal } from '@/domain';
import type {
  Answer,
  Check,
  CheckKey,
  CheckState,
  ElementId,
  ElementRef,
  LessonKey,
  OptionId,
  Scene,
  Verdict,
} from '@/domain';
import { moved, orderItemsOf } from './order-items';
import type { SceneSelection } from '@/renderer';
import { useProgress, useProgressActions } from '../progress';

export interface CheckSession {
  readonly check: Check;
  readonly state: CheckState;
  readonly settled: boolean;
  readonly lastVerdict: Verdict | null;
  readonly pending: ElementRef | OptionId | null;
  readonly selection: SceneSelection | undefined;
  readonly sequence: readonly ElementId[];
  choose(option: OptionId): void;
  move(id: ElementId, to: number): void;
  select(target: ElementRef): void;
  submit(): void;
  reveal(): void;
}

interface Local {
  readonly key: CheckKey;
  readonly pending: ElementRef | OptionId | null;
  readonly sequence: readonly ElementId[] | null;
  readonly lastVerdict: Verdict | null;
}

const blank = (key: CheckKey): Local => ({
  key,
  pending: null,
  sequence: null,
  lastVerdict: null,
});

function answerOf(
  check: Check,
  pending: Local['pending'],
  sequence: readonly ElementId[],
): Answer | null {
  if (check.kind === 'order') return { kind: 'order', sequence };
  if (pending === null) return null;
  if (check.kind === 'choice' && typeof pending === 'string') {
    return { kind: 'choice', option: pending };
  }
  if (check.kind === 'predict' && typeof pending !== 'string') {
    return { kind: 'predict', target: pending };
  }
  return null;
}

function selectionOf(
  check: Check,
  settled: boolean,
  pending: Local['pending'],
  onSelect: (ref: ElementRef) => void,
): SceneSelection | undefined {
  if (check.kind !== 'predict') return undefined;
  if (settled) return { selected: check.correct, onSelect };
  return { selected: typeof pending === 'string' ? null : pending, onSelect };
}

function sequenceOf(
  check: Check,
  scene: Scene,
  settled: boolean,
  arranged: readonly ElementId[] | null,
): readonly ElementId[] {
  if (check.kind !== 'order') return [];
  if (settled) return check.correct;
  return arranged ?? orderItemsOf(check, scene).map((item) => item.id);
}

function outcomeOf(
  check: Check,
  answer: Answer,
  current: CheckState,
): { readonly verdict: Verdict; readonly state: CheckState } | null {
  const verdict = judge(check, answer);
  if (!verdict.ok) return null;
  const next = recordVerdict(current, verdict.value);
  return next.ok ? { verdict: verdict.value, state: next.value } : null;
}

export function useCheckSession(lesson: LessonKey, check: Check, scene: Scene): CheckSession {
  const key = checkKey(lesson, check.id);
  const state = useProgress((progress) => checkStateOf(progress, key));
  const actions = useProgressActions();
  const [stored, setLocal] = useState<Local>(blank(key));
  const local = stored.key === key ? stored : blank(key);
  const written = useRef<CheckState | null>(null);
  const submitted = useRef(false);

  useEffect(() => {
    written.current = null;
    submitted.current = false;
  });

  const settled = state.status !== 'open';
  const live = (): CheckState => written.current ?? state;
  const editable = (): boolean => live().status === 'open';
  const sequence = sequenceOf(check, scene, settled, local.sequence);

  const move = (id: ElementId, to: number): void => {
    if (editable() && check.kind === 'order') {
      setLocal({ ...local, key, sequence: moved(sequence, id, to) });
    }
  };

  const write = (next: CheckState): void => {
    written.current = next;
    actions.setCheckState(key, next);
  };

  const choose = (option: OptionId): void => {
    if (editable() && check.kind === 'choice') setLocal({ ...local, key, pending: option });
  };

  const select = (target: ElementRef): void => {
    if (editable() && check.kind === 'predict') setLocal({ ...local, key, pending: target });
  };

  const submit = (): void => {
    const answer = answerOf(check, local.pending, sequence);
    const outcome = answer === null ? null : outcomeOf(check, answer, live());
    if (!editable() || outcome === null || submitted.current) return;
    submitted.current = true;
    write(outcome.state);
    setLocal({ ...local, lastVerdict: outcome.verdict });
  };

  const revealAnswer = (): void => {
    if (!editable() || !canReveal(live())) return;
    const next = reveal(live());
    if (next.ok) write(next.value);
  };

  return {
    check,
    state,
    settled,
    lastVerdict: local.lastVerdict,
    pending: local.pending,
    selection: selectionOf(check, settled, local.pending, select),
    sequence,
    choose,
    move,
    select,
    submit,
    reveal: revealAnswer,
  };
}
