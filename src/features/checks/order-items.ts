import type { Check, ElementId, Scene } from '@/domain';
import { layoutScene } from '@/renderer';

export interface OrderItem {
  readonly id: ElementId;
  readonly label: string;
}

export function orderItemsOf(check: Check, scene: Scene): readonly OrderItem[] {
  if (check.kind !== 'order') return [];
  const structure = layoutScene(scene).structures.find((s) => s.id === check.structureId);
  return (structure?.elements ?? [])
    .filter((element) => check.correct.includes(element.ref.elementId))
    .map((element) => ({ id: element.ref.elementId, label: element.label }));
}

export function moved(
  sequence: readonly ElementId[],
  id: ElementId,
  to: number,
): readonly ElementId[] {
  const rest = sequence.filter((candidate) => candidate !== id);
  const index = Math.max(0, Math.min(to, rest.length));
  return [...rest.slice(0, index), id, ...rest.slice(index)];
}
