import { err, ok } from '../result';
import {
  dropElementReferences,
  expectKind,
  isTree,
  replaceStructure,
  requireElement,
  requireElementOrNull,
  requireNewElement,
  unknownElement,
} from './scene-access';
import type { EventOf, Reduction } from './scene-access';
import { validateTree } from './tree-shape';
import type { Tree } from './tree-shape';
import type { ElementId, Scene, StepEvent, TreeNode } from './types';

function replaceTree(scene: Scene, event: StepEvent, tree: Tree): Reduction {
  const valid = validateTree(tree, event);
  return valid.ok ? ok(replaceStructure(scene, tree)) : valid;
}

function withoutChild(tree: Tree, child: ElementId): Tree {
  return {
    ...tree,
    root: tree.root === child ? null : tree.root,
    nodes: tree.nodes.map((node) => ({
      ...node,
      children: node.children.map((id) => (id === child ? null : id)),
    })),
  };
}

function detached(tree: Tree, child: ElementId | null): Tree {
  return child === null ? tree : withoutChild(tree, child);
}

function withSlot(node: TreeNode, slot: number, child: ElementId | null): TreeNode {
  const length = Math.max(node.children.length, slot + 1);
  return {
    ...node,
    children: Array.from({ length }, (_, index) =>
      index === slot ? child : (node.children[index] ?? null),
    ),
  };
}

export function applyAddTreeNode(scene: Scene, event: EventOf<'add-tree-node'>): Reduction {
  const tree = expectKind(scene, event, event.structureId, isTree);
  if (!tree.ok) return tree;
  const fresh = requireNewElement(tree.value, event, event.node.id);
  if (!fresh.ok) return fresh;
  return replaceTree(scene, event, { ...tree.value, nodes: [...tree.value.nodes, event.node] });
}

export function applyRemoveTreeNode(scene: Scene, event: EventOf<'remove-tree-node'>): Reduction {
  const { structureId, elementId } = event.target;
  const tree = expectKind(scene, event, structureId, isTree);
  if (!tree.ok) return tree;
  const present = requireElement(tree.value, event, elementId);
  if (!present.ok) return present;
  const cleared = withoutChild(tree.value, elementId);
  const remaining: Tree = {
    ...cleared,
    nodes: cleared.nodes.filter((node) => node.id !== elementId),
  };
  return ok(dropElementReferences(replaceStructure(scene, remaining), structureId, elementId));
}

export function applySetChild(scene: Scene, event: EventOf<'set-child'>): Reduction {
  const tree = expectKind(scene, event, event.structureId, isTree);
  if (!tree.ok) return tree;
  const parent = requireElement(tree.value, event, event.parent);
  if (!parent.ok) return parent;
  const child = requireElementOrNull(tree.value, event, event.child);
  if (!child.ok) return child;
  if (!Number.isInteger(event.slot) || event.slot < 0) {
    return err({
      code: 'index-out-of-range',
      event,
      structureId: event.structureId,
      index: event.slot,
    });
  }
  const freed = detached(tree.value, event.child);
  return replaceTree(scene, event, {
    ...freed,
    nodes: freed.nodes.map((node) =>
      node.id === event.parent ? withSlot(node, event.slot, event.child) : node,
    ),
  });
}

export function applySetRoot(scene: Scene, event: EventOf<'set-root'>): Reduction {
  const tree = expectKind(scene, event, event.structureId, isTree);
  if (!tree.ok) return tree;
  const root = requireElementOrNull(tree.value, event, event.root);
  if (!root.ok) return root;
  return ok(replaceStructure(scene, { ...detached(tree.value, event.root), root: event.root }));
}

export function swapTreeValues(scene: Scene, event: EventOf<'swap'>, tree: Tree): Reduction {
  const nodeA = tree.nodes.find((node) => node.id === event.a);
  if (nodeA === undefined) return unknownElement(event, tree.id, event.a);
  const nodeB = tree.nodes.find((node) => node.id === event.b);
  if (nodeB === undefined) return unknownElement(event, tree.id, event.b);
  const nodes = tree.nodes.map((node) => {
    if (node.id === event.a) return { ...node, value: nodeB.value };
    if (node.id === event.b) return { ...node, value: nodeA.value };
    return node;
  });
  return ok(replaceStructure(scene, { ...tree, nodes }));
}
