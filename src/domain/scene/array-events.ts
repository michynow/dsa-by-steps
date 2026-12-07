import { err, ok } from '../result';
import {
  dropElementReferences,
  expectKind,
  findStructure,
  isArray,
  replaceStructure,
  requireElement,
  requireNewElement,
  unknownElement,
} from './scene-access';
import type { EventOf, Reduction } from './scene-access';
import { swapTreeValues } from './tree-events';
import type { Scene, Structure } from './types';

type ArrayStructure = Extract<Structure, { kind: 'array' }>;

function swapCells(scene: Scene, event: EventOf<'swap'>, array: ArrayStructure): Reduction {
  const { cells } = array;
  const cellA = cells.find((cell) => cell.id === event.a);
  if (cellA === undefined) return unknownElement(event, event.structureId, event.a);
  const cellB = cells.find((cell) => cell.id === event.b);
  if (cellB === undefined) return unknownElement(event, event.structureId, event.b);
  const swapped = cells.map((cell) => {
    if (cell.id === event.a) return cellB;
    if (cell.id === event.b) return cellA;
    return cell;
  });
  return ok(replaceStructure(scene, { ...array, cells: swapped }));
}

export function applySwap(scene: Scene, event: EventOf<'swap'>): Reduction {
  const found = findStructure(scene, event, event.structureId);
  if (!found.ok) return found;
  switch (found.value.kind) {
    case 'array':
      return swapCells(scene, event, found.value);
    case 'tree':
      return swapTreeValues(scene, event, found.value);
    case 'linked-list':
    case 'stack':
    case 'queue':
    case 'hash-map':
      return err({
        code: 'wrong-kind',
        event,
        structureId: event.structureId,
        actual: found.value.kind,
      });
  }
}

export function applyInsertCell(scene: Scene, event: EventOf<'insert-cell'>): Reduction {
  const array = expectKind(scene, event, event.structureId, isArray);
  if (!array.ok) return array;
  const { cells } = array.value;
  if (!Number.isInteger(event.index) || event.index < 0 || event.index > cells.length) {
    return err({
      code: 'index-out-of-range',
      event,
      structureId: event.structureId,
      index: event.index,
    });
  }
  const fresh = requireNewElement(array.value, event, event.cell.id);
  if (!fresh.ok) return fresh;
  const next = [...cells.slice(0, event.index), event.cell, ...cells.slice(event.index)];
  return ok(replaceStructure(scene, { ...array.value, cells: next }));
}

export function applyRemoveCell(scene: Scene, event: EventOf<'remove-cell'>): Reduction {
  const { structureId, elementId } = event.target;
  const array = expectKind(scene, event, structureId, isArray);
  if (!array.ok) return array;
  const present = requireElement(array.value, event, elementId);
  if (!present.ok) return present;
  const cells = array.value.cells.filter((cell) => cell.id !== elementId);
  return ok(
    dropElementReferences(
      replaceStructure(scene, { ...array.value, cells }),
      structureId,
      elementId,
    ),
  );
}
