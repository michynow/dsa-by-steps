import { err, ok } from '../result';
import type { Result } from '../result';
import { unknownElement } from './scene-access';
import type { ElementId, SceneError, StepEvent, Structure, TreeNode } from './types';

export type Tree = Extract<Structure, { kind: 'tree' }>;

export function childIdsOf(node: TreeNode): readonly ElementId[] {
  return node.children.filter((child): child is ElementId => child !== null);
}

function parentMapOf(tree: Tree): ReadonlyMap<ElementId, ElementId> {
  return new Map(tree.nodes.flatMap((node) => childIdsOf(node).map((child) => [child, node.id])));
}

function climbs(
  parentOf: ReadonlyMap<ElementId, ElementId>,
  from: ElementId,
  budget: number,
): boolean {
  const parent = parentOf.get(from);
  if (parent === undefined) return false;
  return budget === 0 || climbs(parentOf, parent, budget - 1);
}

function hasCycle(tree: Tree): boolean {
  const parentOf = parentMapOf(tree);
  return tree.nodes.some((node) => climbs(parentOf, node.id, tree.nodes.length));
}

export function validateTree(tree: Tree, event: StepEvent): Result<null, SceneError> {
  const ids = new Set(tree.nodes.map((node) => node.id));
  const references = [tree.root, ...tree.nodes.flatMap((node) => node.children)];
  const missing = references.find((id) => id !== null && !ids.has(id));
  if (missing !== undefined && missing !== null) return unknownElement(event, tree.id, missing);
  const referenced = [
    ...tree.nodes.flatMap(childIdsOf),
    ...(tree.root === null ? [] : [tree.root]),
  ];
  const shared = referenced.find((id, index) => referenced.indexOf(id) !== index);
  if (shared !== undefined) {
    return err({ code: 'duplicate-id', event, namespace: 'element', id: shared });
  }
  return hasCycle(tree) ? err({ code: 'cycle', event, structureId: tree.id }) : ok(null);
}
